import { test,expect } from '@playwright/test';

for (const [name,role] of [['learner','learner'],['author','course_author'],['instructor','instructor'],['assessor','assessor'],['admin','administrator']] as const) {
 test(`${role} can sign in and view their workspace`,async({page})=>{
   await page.goto('/');
   await page.getByLabel('Email').fill(`${name}@edusphere.test`);
   await page.getByLabel('Password').fill('EduSphere123!');
   await page.getByRole('button',{name:'Sign in'}).click();
   await expect(page.getByRole('heading',{name:`${role==='course_author'?'Course author':role[0].toUpperCase()+role.slice(1)} dashboard`})).toBeVisible();
   await expect(page.getByRole('heading',{name:'Courses'})).toBeVisible();
   if(role==='administrator') await expect(page.getByRole('button',{name:'Load learning report'})).toBeVisible();
   if(role==='course_author'||role==='instructor') await expect(page.getByRole('button',{name:'Create course'})).toBeVisible();
 });
}
test('author creates a course and learner enrolls and completes its lesson',async({page})=>{
 const title=`Browser course ${Date.now()}`;
 async function login(name:string){await page.goto('/');await page.getByLabel('Email').fill(`${name}@edusphere.test`);await page.getByLabel('Password').fill('EduSphere123!');await page.getByRole('button',{name:'Sign in'}).click();await expect(page.getByRole('heading',{name:'Courses'})).toBeVisible();await page.getByLabel('Show test data').check()}
 await login('author');
 await page.getByLabel('New course title').fill(title);await page.getByRole('button',{name:'Create course'}).click();
 const card=page.locator('li').filter({hasText:title});await expect(card).toBeVisible();await card.getByRole('button',{name:'Open'}).click();
 await page.getByLabel('Title',{exact:true}).first().fill('Introduction');await page.getByRole('button',{name:'Add topic'}).click();
 await page.getByRole('combobox',{name:'Topic'}).selectOption({label:'Introduction'});await page.getByLabel('Title',{exact:true}).first().fill('First lesson');await page.getByLabel('Lesson text').fill('Synthetic lesson body');await page.getByRole('button',{name:'Add lesson'}).click();
 await expect(page.getByRole('button',{name:'First lesson'})).toBeVisible();await page.getByRole('button',{name:'Publish course'}).click();await expect(page.getByRole('status')).toContainText('published');
 await page.getByRole('button',{name:'Sign out'}).click();await login('learner');
 const learnerCard=page.locator('li').filter({hasText:title});await learnerCard.getByRole('button',{name:'Enroll'}).click();await expect(learnerCard.getByRole('button',{name:'Open'})).toBeVisible();await learnerCard.getByRole('button',{name:'Open'}).click();
 await page.getByRole('button',{name:'First lesson'}).click();await expect(page.getByText('Synthetic lesson body')).toBeVisible();await page.getByRole('button',{name:'Mark complete'}).click();await expect(page.getByText('✓')).toBeVisible();
});
test('learner submits an assignment and administrator grades via rubric',async({page,request})=>{
 const title=`Browser grading ${Date.now()}`, assessmentTitle=`Assignment ${Date.now()}`;
 const loginResponse=await request.post('http://localhost:4000/api/v1/auth/login',{data:{email:'admin@edusphere.test',password:'EduSphere123!'}});expect(loginResponse.ok()).toBeTruthy();const {accessToken}=await loginResponse.json();const headers={Authorization:`Bearer ${accessToken}`};
 const c=await request.post('http://localhost:4000/api/v1/courses',{headers,data:{title}});expect(c.status()).toBe(201);const course=await c.json();
 const a=await request.post(`http://localhost:4000/api/v1/courses/${course.id}/assessments`,{headers,data:{title:assessmentTitle,passingScore:70,maxAttempts:1}});expect(a.status()).toBe(201);
 expect((await request.post(`http://localhost:4000/api/v1/courses/${course.id}/publish`,{headers})).ok()).toBeTruthy();
 async function login(name:string){await page.goto('/');await page.getByLabel('Email').fill(`${name}@edusphere.test`);await page.getByLabel('Password').fill('EduSphere123!');await page.getByRole('button',{name:'Sign in'}).click();await expect(page.getByRole('heading',{name:'Courses'})).toBeVisible();await page.getByLabel('Show test data').check()}
 await login('learner');const card=page.locator('li').filter({hasText:title});await card.getByRole('button',{name:'Enroll'}).click();await expect(card.getByRole('button',{name:'Open'})).toBeVisible();await card.getByRole('button',{name:'Open'}).click();
 await page.locator('div').filter({hasText:assessmentTitle}).filter({has:page.getByRole('button',{name:'Start'})}).last().getByRole('button',{name:'Start'}).click();
 const attempt=page.locator('article').filter({hasText:assessmentTitle});await expect(attempt).toBeVisible();await attempt.getByLabel('Assignment submission').fill('Synthetic assignment work');await attempt.getByRole('button',{name:'Submit assignment'}).click();await expect(attempt).toContainText(/submitted/i);
 await page.getByRole('button',{name:'Sign out'}).click();await login('admin');
 const rubric=page.locator('form').filter({has:page.getByRole('heading',{name:`Rubric: ${assessmentTitle}`})});await expect(rubric).toBeVisible();await rubric.getByLabel('Quality (0–100)').fill('80');await rubric.getByLabel('Evidence (0–100)').fill('90');await rubric.getByLabel('Feedback').fill('Well done');await rubric.getByRole('button',{name:'Grade rubric'}).click();
 await expect(page.locator('article').filter({hasText:assessmentTitle})).toContainText('85');
});
test('catalog searches demonstration courses and keeps test data opt-in',async({page,request})=>{
 const synthetic=`Browser course ${Date.now()}`;
 const login=await request.post('http://localhost:4000/api/v1/auth/login',{data:{email:'author@edusphere.test',password:'EduSphere123!'}});const {accessToken}=await login.json();
 expect((await request.post('http://localhost:4000/api/v1/courses',{headers:{Authorization:`Bearer ${accessToken}`},data:{title:synthetic}})).status()).toBe(201);
 await page.goto('/');await page.getByLabel('Email').fill('author@edusphere.test');await page.getByLabel('Password').fill('EduSphere123!');await page.getByRole('button',{name:'Sign in'}).click();
 await expect(page.getByText('Foundations of Digital Learning')).toBeVisible();await expect(page.getByText(synthetic)).toHaveCount(0);
 await page.getByLabel('Search courses').fill('Creative Problem Solving');await expect(page.getByText('Creative Problem Solving')).toBeVisible();await expect(page.getByText('Foundations of Digital Learning')).toHaveCount(0);
 await page.getByLabel('Search courses').fill(synthetic);await page.getByLabel('Show test data').check();await expect(page.getByText(synthetic)).toBeVisible();
});
test('learner dashboard remains navigable at mobile width',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/');await page.getByLabel('Email').fill('learner@edusphere.test');await page.getByLabel('Password').fill('EduSphere123!');await page.getByRole('button',{name:'Sign in'}).click();
 await expect(page.getByRole('heading',{name:'Learner dashboard'})).toBeVisible();await expect(page.getByRole('navigation',{name:'Main navigation'})).toBeVisible();await expect(page.getByLabel('Search courses')).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBeTruthy();
});
