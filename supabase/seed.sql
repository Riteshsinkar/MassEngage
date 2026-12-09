-- Demo data for ONE existing account. Replace YOUR_EMAIL, then run once in the Supabase SQL Editor.
do $$
declare u uuid;
begin
  select id into u from auth.users where email = 'YOUR_EMAIL';
  if u is null then raise exception 'No user with that email. Register in the app first.'; end if;
  if exists (select 1 from public.leads where owner_id = u) then raise exception 'This account already has leads; seed skipped.'; end if;

  insert into campaigns (owner_id, name, description, type, status, start_date, end_date) values
    (u, 'Cloud Summit 2026', 'Webinar series on cloud migration', 'Google Cloud', 'Active', '2026-09-01', '2027-02-28'),
    (u, 'Autumn Newsletter', 'Monthly email nurture sequence', 'Email Marketing', 'Active', '2026-09-15', null),
    (u, 'LinkedIn Outreach', 'Paid and organic social campaign', 'Social Media', 'Active', '2026-10-01', '2026-12-31'),
    (u, 'Website Demo Requests', 'Inbound demo form leads', 'Website', 'Active', '2026-01-01', null),
    (u, 'Partner Referrals', 'Leads from partner program', 'Other', 'Completed', '2026-03-01', '2026-08-31');

  insert into leads (owner_id, campaign_id, first_name, last_name, email, phone, company, job_title, country, city, source, assigned_to, status, created_at)
  select u, c.id, v.fn, v.ln, v.em, v.ph, v.co, v.jt, v.cn, v.ct, v.src, v.asg, v.st, now() - (v.d || ' days')::interval
  from (values
    ('Aarav','Mehta','aarav.mehta@example.com','+91 98200 11001','Nimbus Tech','CTO','India','Pune','Google Cloud','Riya','Qualified','Cloud Summit 2026',4),
    ('Sneha','Kulkarni','sneha.k@example.com','+91 98200 11002','BrightPath Edu','Head of IT','India','Mumbai','Google Cloud','Riya','New','Cloud Summit 2026',2),
    ('Rohan','Iyer','rohan.iyer@example.com','+91 98200 11003','Zenith Logistics','VP Operations','India','Chennai','Google Cloud','Karan','Proposal','Cloud Summit 2026',20),
    ('Emily','Carter','emily.carter@example.com','+1 415 555 0101','Northwind Retail','Marketing Director','USA','Austin','Email','Karan','Contacted','Autumn Newsletter',9),
    ('Liam','Walker','liam.walker@example.com','+1 415 555 0102','Harbor Finance','CFO','USA','Boston','Email','Riya','New','Autumn Newsletter',1),
    ('Sophie','Martin','sophie.martin@example.com','+33 1 55 55 01 03','Atelier Digital','Founder','France','Lyon','Email','Karan','Converted','Autumn Newsletter',45),
    ('Noah','Fischer','noah.fischer@example.com','+49 30 555 0104','Berlin Mobility','Product Lead','Germany','Berlin','Email','Riya','Lost','Autumn Newsletter',60),
    ('Priya','Nair','priya.nair@example.com','+91 98200 11005','Kerala Foods','Operations Manager','India','Kochi','Social Media','Karan','Contacted','LinkedIn Outreach',7),
    ('Daniel','Brown','daniel.brown@example.com','+44 20 7946 0106','Thames Analytics','Data Lead','UK','London','Social Media','Riya','Qualified','LinkedIn Outreach',12),
    ('Mia','Rossi','mia.rossi@example.com','+39 02 5550 107','Milano Design','Creative Director','Italy','Milan','Social Media','Karan','New','LinkedIn Outreach',3),
    ('Arjun','Singh','arjun.singh@example.com','+91 98200 11008','Capital Edge','Managing Partner','India','Delhi','Social Media','Riya','Proposal','LinkedIn Outreach',25),
    ('Olivia','Nguyen','olivia.nguyen@example.com','+61 2 5550 0109','Southern Cross Health','IT Manager','Australia','Sydney','Website','Karan','Converted','Website Demo Requests',70),
    ('Lucas','Silva','lucas.silva@example.com','+55 11 5550 0110','Verde Energia','Procurement Head','Brazil','Sao Paulo','Website','Riya','Qualified','Website Demo Requests',15),
    ('Ananya','Reddy','ananya.reddy@example.com','+91 98200 11011','Deccan Pharma','Director','India','Hyderabad','Website','Karan','Contacted','Website Demo Requests',6),
    ('Ethan','Clark','ethan.clark@example.com','+1 206 555 0112','Pacific Freight','COO','USA','Seattle','Website','Riya','New','Website Demo Requests',0),
    ('Isabella','Garcia','isabella.garcia@example.com','+34 91 555 0113','Sol Hospitality','General Manager','Spain','Madrid','Website','Karan','Lost','Website Demo Requests',40),
    ('Vikram','Joshi','vikram.joshi@example.com','+91 98200 11014','Sahyadri Motors','Sales Head','India','Pune','Referral','Riya','Converted','Partner Referrals',90),
    ('Hannah','Muller','hannah.muller@example.com','+41 44 555 0115','Alpen Insurance','Risk Manager','Switzerland','Zurich','Referral','Karan','Proposal','Partner Referrals',55),
    ('Kenji','Tanaka','kenji.tanaka@example.com','+81 3 5550 0116','Sakura Robotics','Engineering Lead','Japan','Tokyo','Event','Riya','Contacted',null,11),
    ('Fatima','Khan','fatima.khan@example.com','+971 4 555 0117','Gulf Trade Co','Business Development','UAE','Dubai','Event','Karan','New',null,5)
  ) as v(fn, ln, em, ph, co, jt, cn, ct, src, asg, st, camp, d)
  left join campaigns c on c.name = v.camp and c.owner_id = u;

  insert into activities (owner_id, lead_id, type, description, activity_date)
  select u, l.id, v.t, v.ds, now() - (v.d || ' days')::interval
  from (values
    ('aarav.mehta@example.com','Call','Intro call about migration timeline',3),
    ('aarav.mehta@example.com','Note','Wants a proposal by end of month',3),
    ('rohan.iyer@example.com','Meeting','Demo with the operations team',18),
    ('rohan.iyer@example.com','Email','Sent pricing proposal',16),
    ('emily.carter@example.com','Email','Replied to newsletter offer',8),
    ('sophie.martin@example.com','Follow-up','Contract signed and onboarding started',30),
    ('priya.nair@example.com','Call','Left voicemail',6),
    ('daniel.brown@example.com','Meeting','Discovery call',10),
    ('arjun.singh@example.com','Follow-up','Waiting for budget approval',14),
    ('olivia.nguyen@example.com','Note','Converted after second demo',50)
  ) as v(em, t, ds, d)
  join leads l on l.email = v.em and l.owner_id = u;
end $$;
