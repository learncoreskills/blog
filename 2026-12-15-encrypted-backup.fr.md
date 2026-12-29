---
kind: news
lang: fr
slug: encrypted-backup
reviewed: false
---

# Une sauvegarde chiffrée facultative sur votre propre compte GitHub

La progression des enfants vit dans le navigateur : une nouvelle tablette ou un cache vidé obligeait à tout recommencer, sauf si vous aviez exporté un fichier. L'espace parent propose maintenant une page Sauvegarde qui garde une copie chiffrée dans votre propre compte GitHub.

**Comment ça marche.** Vous collez un jeton GitHub qui n'a que la permission gist et vous choisissez une phrase secrète. La page chiffre les profils et résultats de chaque enfant dans le navigateur, puis dépose le texte chiffré dans un gist privé. Sur un nouvel appareil, vous collez un jeton, saisissez la phrase secrète et restaurez.

**Ce qui est protégé.** Les surnoms et les résultats sont illisibles sans la phrase secrète. Nous ne recevons jamais la sauvegarde, le jeton ni la phrase secrète, et la page n'affiche ni publicité ni mesure d'audience.

**Ce qui ne l'est pas.** Si vous perdez la phrase secrète, personne ne peut récupérer la sauvegarde, nous non plus. GitHub conserve les anciennes révisions d'un gist, chacune restant chiffrée avec la phrase secrète de l'époque. GitHub peut toujours voir que le gist existe et quand il a changé.

C'est facultatif et inactif tant que vous ne l'utilisez pas. Un guide d'aide explique pas à pas la création du jeton, et la politique de confidentialité est mise à jour.

**Pourquoi ce choix.** Beaucoup de familles partagent une seule tablette, changent d'appareil ou vident parfois le navigateur, et un fichier exporté s'oublie facilement dans un dossier de téléchargements. Garder la sauvegarde dans votre propre compte GitHub vous laisse le contrôle : vous voyez le gist, vous pouvez le supprimer quand vous voulez et révoquer le jeton à tout moment dans vos paramètres GitHub. Rien n'est conservé de notre côté.

**Une bonne habitude.** Faites une sauvegarde après une grosse semaine de pratique, puis avant de réinitialiser un appareil. Choisissez une phrase secrète dont vous vous souviendrez, ou rangez-la dans un gestionnaire de mots de passe, car sans elle la copie chiffrée ne peut pas être ouverte. La restauration sur un nouvel appareil prend une minute : collez un jeton, saisissez la phrase secrète, et le profil et les résultats de chaque enfant reviennent.
