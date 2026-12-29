---
title: "Every activity on its own: a lighter way to grow the course"
summary: "Each practice activity is now a small, self-contained unit that can be tried and checked on its own, and the mathematics course is described by a single catalogue. Children see no change; adding new activities gets simpler."
kind: article
lang: en
slug: activity-plugin-catalogue
grade: "K–G6"
reviewed: false
---

Children will notice nothing different today, and that is the point. Behind the scenes, every practice activity in the mathematics course has been reshaped into a small, self-contained unit, and the course itself is now described by one readable catalogue. It is the kind of change that makes the next hundred activities easier to build than the last hundred.

**Why we did it.** Until now, an activity was scattered. Its questions lived in one place, its pictures in the app, its wording in another folder, and the list saying which topic it belonged to in yet another. Changing one activity meant touching several places, and you could not play it or check it without the rest of the course around it. With roughly a thousand activities, that adds up to slow work and easy mistakes.

**What an activity is now.** Each activity is a single folder that holds everything it needs: how it makes questions, how it checks answers, its English and French wording, and its own tests. Every activity builds on the same shared foundation, which handles the common parts of a practice session (how many questions, the flow, the feedback). Only what makes an activity different is written for that activity.

```
Before                          After
questions  -> topic package     one folder per activity:
pictures   -> the app             questions + answers
wording    -> central files       English + French wording
placement  -> hand-kept lists     its own tests
                                the catalogue says where it appears
```

**The catalogue.** The mathematics course is now just a catalogue: levels, topics, skills, and which activities appear where. To move an activity to another topic or reorder a list, a maintainer edits the catalogue; no question-making code is involved. If the catalogue mentions an activity that does not exist, or a grade the activity does not support, the check says so in plain words before anything reaches children.

**A playground for trying things.** There is now a preview page where a developer can pick any activity, choose a difficulty, a language and a fixed starting point, and play it without launching the whole site. The same starting point always gives the same questions, which makes checking an activity reliable.

## What parents will notice

- **Nothing lost.** Every activity keeps its identity and its place, so saved progress and old links keep working.
- **Same questions, same order.** We compared the course before and after to confirm the activities, their order and their questions are unchanged.
- **Faster additions over time.** New activities start from a ready-made template that already has English and French wording and passing tests.

## Honest numbers

We set two goals for the change and measured both. Checking a single activity on its own took about 24 seconds, comfortably inside our one-minute goal. Building the whole mathematics course, however, did **not** meet its goal: we wanted it to take no more than 20 percent longer than before, and it took about 47 seconds instead of about 13.5, roughly 3.5 times as long. That only affects the people building the site, not children using it, and we did not change anything to hide the gap. It is now a known item to improve.
