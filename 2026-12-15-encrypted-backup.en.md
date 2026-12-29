---
kind: news
lang: en
slug: encrypted-backup
reviewed: false
---

# An optional encrypted backup to your own GitHub account

Children's progress lives in the browser, so a new tablet or a cleared cache used to mean starting over unless you exported a file. The Parent Area now has a Backup page that keeps an encrypted copy in your own GitHub account.

**How it works.** You paste a GitHub token that has only the gist permission and choose a passphrase. The page encrypts every child's profile and results in the browser, then stores the encrypted text as a private gist. On a new device you paste a token, type the passphrase and restore.

**What is protected.** The nicknames and results are unreadable without the passphrase. We never receive the backup, the token or the passphrase, and the page runs no ads and no analytics.

**What is not.** If you lose the passphrase, nobody can recover the backup, including us. GitHub keeps old revisions of a gist, and each stays encrypted with the passphrase used at the time. GitHub can still see that the gist exists and when it changed.

It is optional and off until you use it. A step-by-step help guide covers creating the token, and the privacy policy is updated.

**Why we built it this way.** Many families share one tablet, switch devices, or clear the browser now and then, and an exported file is easy to forget in a downloads folder. Keeping the backup in your own GitHub account means you stay in control: you can see the gist, delete it whenever you like, and revoke the token at any time from your GitHub settings. Nothing about it is stored on our side.

**A good habit.** Take a backup after a big practice week, and again before you reset a device. Choose a passphrase you will remember, or keep it in a password manager, because without it the encrypted copy cannot be opened. Restoring on a new device takes a minute: paste a token, type the passphrase, and every child's profile and results come back.
