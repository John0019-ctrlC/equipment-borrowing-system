# BorrowBuddy sa localhost
## 1. Unang takbo sa Windows

Kailangan ng Node.js 24 na may npm, XAMPP MySQL at internet. I-extract ang ZIP sa bagong folder. Sa XAMPP Control Panel, i-start ang MySQL. Hindi kailangan ang Apache.

Sa folder na may package.json, buksan ang PowerShell at patakbuhin nang paisa-isa.

```powershell
npm.cmd ci
if (!(Test-Path .env)) { Copy-Item .env.localhost.example .env }
notepad .env
```

Kung may password ang local MySQL, ilagay ito sa DB_PASS. Itama rin ang DB_USER at DB_PORT kung iba ang setup. I-save ang file bilang .env, walang .txt. Gumamit ng bagong folder kung may dati nang .env para hindi ito mapalitan.

```powershell
npm.cmd run demo
```

Buksan ang [login](http://localhost:3001/login). Para sa unang test, gamitin ang demo accounts sa page. Parehong off muna ang Google at CAPTCHA sa template. Automatic ang paggawa ng equipment_round2_demo database at tables. Dapat may CREATE privilege ang local database user. Walang kailangang i-import na SQL. Sariling records ang makikita sa bawat PC. Kung may database nang ganito ang pangalan, i-backup muna bago gamitin.

## 2. Google sign-in para sa bawat developer

Gamitin ang sariling development credentials o credentials na ibinigay ng project owner sa awtorisadong developer sa pamamagitan ng private password manager. Huwag isama ang .env o downloaded client JSON sa Git, ZIP, screenshots o group chat. Hindi sapat ang project ID lang.

1. Sa [Google Cloud](https://console.cloud.google.com/projectcreate), gumawa ng sariling development project kung wala kang access sa team project. Kung may access, piliin ang BorrowBuddy (borrowbuddy-519004). Huwag ulitin ang setup kung may valid credentials na.
2. Sa [Google Auth Platform](https://console.cloud.google.com/auth/overview), kung bagong project, piliin ang Get started. Ilagay ang BorrowBuddy, support email at contact email. Piliin ang External at manatili sa Testing. Basahin ang policy bago sumang-ayon. Sa Audience, idagdag ang CSPC test email kung kailangan ng access.
3. Sa Clients, piliin ang Create client at Web application. Sa Authorized redirect URIs idagdag ang eksaktong address sa ibaba. I-save at itago nang pribado ang client ID at secret.

```text
http://localhost:3001/auth/google/callback
```

4. Sa .env, punan ang GOOGLE_CLIENT_ID at GOOGLE_CLIENT_SECRET. Gawing DEMO_GOOGLE_AUTH=1. Awtomatikong binubuo ng demo ang callback gamit ang PORT.
5. Pagkatapos ng restart, piliin ang Sign in with Google. Kailangan ng verified Google Workspace account na nagtatapos sa @cspc.edu.ph. Kung bagong user, kumpletuhin ang school ID, course at organization.

## 3. reCAPTCHA v2

1. Sa [reCAPTCHA registration](https://www.google.com/recaptcha/admin/create), ilagay ang BorrowBuddy Localhost. Piliin ang Challenge (v2) at “I'm not a robot” Checkbox.
2. Sa Domains, ilagay ang localhost lang at pindutin ang Enter. Piliin ang tamang project at isumite. Kung may valid localhost key pair na, puwedeng gamitin iyon nang hindi gumagawa ulit.
3. Kopyahin ang site key sa RECAPTCHA_SITE_KEY at ang katambal na secret key sa RECAPTCHA_SECRET_KEY. Gawing DEMO_RECAPTCHA=1.

## 4. Restart at test

I-save ang .env. Sa terminal ng demo, pindutin ang Ctrl+C at patakbuhin ulit ang npm.cmd run demo. Gamitin ang **http://localhost:3001/login** mula umpisa hanggang dulo. Huwag lumipat sa 127.0.0.1 habang nagla-login.

- Sa [signup](http://localhost:3001/signup) at login, tingnan kung may Google button at checkbox. Sa password login, subukan muna nang walang check para makita ang validation. Pagkatapos, kumpletuhin ang checkbox at mag-login gamit ang demo account.
- Sa Google login, pumili ng school account at tiyaking nakabalik sa BorrowBuddy. Ang Google button ay hiwalay sa password form.
- Kung walang button o checkbox, tingnan ang filename, dalawang switch, apat na value at restart. Kung redirect_uri_mismatch, itugma ang callback pati port at walang slash sa dulo. Kung invalid domain, tingnan kung localhost ang domain ng v2 key.
- Kung EADDRINUSE, ihinto ang naunang demo sa terminal nito. Kung may MySQL error, tingnan ang XAMPP, port, credentials at permissions. Pagkatapos ng test, Ctrl+C para ihinto ang server.

Para sa local demo lang ito. Huwag i-deploy ang demo accounts o gamitin ang totoong borrower records.

[Google OAuth web client guide](https://developers.google.com/identity/protocols/oauth2/web-server) · [reCAPTCHA domain validation](https://developers.google.com/recaptcha/docs/domain_validation)
