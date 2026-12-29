---
kind: news
lang: en
slug: nightly-helper-and-confusing-button
reviewed: false
---

# A careful helper that improves the activities, and a button for "I did not get it"

There are far too many activities here for one person to re-check by hand every week, so we built a helper that does a first round of that work: it picks one small corner of the site, looks for problems, fixes the best ones and keeps a fix only if every check passes.

**One corner at a time.** Each run takes one topic for one grade, for example place value in Grade 2. It plays the questions as imaginary pupils would, asks several reviewers with different concerns (curriculum, accessibility, correct answers) what is wrong, and works on the most useful findings first. A separate reviewer then checks each fix. If a check fails, the change is undone and noted for a human.

```
 pick a corner ──> look for problems ──> fix one ──> checks pass? ──> keep it, or undo it
```

**What it never touches.** It does not change the privacy or consent text, the advertising settings, how the site is published, or its own rules and checks. It never loosens a check to make a change pass, and a change that could break a child's saved progress is blocked.

**It learns from its mistakes.** When a check rejects a change, or we undo one, a short note is kept for the reviewer who got it wrong, so the same slip is less likely next time. A mistake that keeps coming back turns into a suggestion for a stronger check, which a person has to approve. The helper can never make its own checks easier.

**How to stop it.** One pause switch stops every future run until it is lifted, and any run can be undone as a whole. After three failing runs in a row it pauses itself. So far it has been started by hand; the nightly timetable is not switched on yet. It can also be set to work through one corner after another until it is paused, waiting by itself when something gets in the way.

**Telling us what confused your child.** In the parent area you can now turn on optional practice notes. It is off unless you choose it. When it is on, a small "This was confusing" button appears under each question, and the device also notes the questions left unanswered.

Those notes stay on your device. Nothing is sent. If you want us to see them, you export a small summary file and send it to us yourself. It holds counts and question numbers under a random code, with no name and no birth year. We use it to find the questions that need a clearer picture or simpler words. Turn the option off and the notes are deleted.

**Why this matters.** Our imaginary pupils can tell us that a question is broken. Only a real child can tell us that it is puzzling. If something trips your child up, one tap is now enough to remember exactly which question it was.
