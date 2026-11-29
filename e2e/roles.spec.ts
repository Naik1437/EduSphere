import { test,expect } from '@playwright/test';

for (const [name,role] of [['learner','learner'],['author','course_author'],['instructor','instructor'],['assessor','assessor'],['admin','administrator']] as const) {
 test(`${role} can sign in and view their workspace`,async({page})=>{
   await page.goto('/');
   await page.getByLabel('Email').fill(`${name}@edusphere.test`);
   await page.getByLabel('Password').fill('EduSphere123!');
   await page.getByRole('button',{name:'Sign in'}).click();
   await expect(page.getByText(role,{exact:false}).first()).toBeVisible();
   await expect(page.getByRole('heading',{name:'Courses'})).toBeVisible();
   if(role==='administrator') await expect(page.getByRole('button',{name:'Load learning report'})).toBeVisible();
   if(role==='course_author'||role==='instructor') await expect(page.getByRole('button',{name:'Create course'})).toBeVisible();
 });
}
test('author creates a course and learner enrolls and completes its lesson',async({page})=>{
 const title=`Browser course ${Date.now()}`;
 async function login(name:string){await page.goto('/');await page.getByLabel('Email').fill(`${name}@edusphere.test`);await page.getByLabel('Password').fill('EduSphere123!');await page.getByRole('button',{name:'Sign in'}).click();await expect(page.getByRole('heading',{name:'Courses'})).toBeVisible()}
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
 async function login(name:string){await page.goto('/');await page.getByLabel('Email').fill(`${name}@edusphere.test`);await page.getByLabel('Password').fill('EduSphere123!');await page.getByRole('button',{name:'Sign in'}).click();await expect(page.getByRole('heading',{name:'Courses'})).toBeVisible()}
 await login('learner');const card=page.locator('li').filter({hasText:title});await card.getByRole('button',{name:'Enroll'}).click();await expect(card.getByRole('button',{name:'Open'})).toBeVisible();await card.getByRole('button',{name:'Open'}).click();
 await page.locator('div').filter({hasText:assessmentTitle}).filter({has:page.getByRole('button',{name:'Start'})}).last().getByRole('button',{name:'Start'}).click();
 const attempt=page.locator('article').filter({hasText:assessmentTitle});await expect(attempt).toBeVisible();await attempt.getByLabel('Assignment submission').fill('Synthetic assignment work');await attempt.getByRole('button',{name:'Submit assignment'}).click();await expect(attempt).toContainText('submitted');
 await page.getByRole('button',{name:'Sign out'}).click();await login('admin');
 const rubric=page.locator('form').filter({has:page.getByRole('heading',{name:`Rubric: ${assessmentTitle}`})});await expect(rubric).toBeVisible();await rubric.getByLabel('Quality (0–100)').fill('80');await rubric.getByLabel('Evidence (0–100)').fill('90');await rubric.getByLabel('Feedback').fill('Well done');await rubric.getByRole('button',{name:'Grade rubric'}).click();
 await expect(page.locator('article').filter({hasText:assessmentTitle})).toContainText('85');
});
