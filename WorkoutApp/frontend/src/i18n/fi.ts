import type { Translations } from './en';

// Finnish texts. Must contain every key from en.ts.
export const fi: Translations = {
  // Common
  'common.error': 'Virhe',
  'common.success': 'Onnistui',
  'common.cancel': 'Peruuta',
  'common.delete': 'Poista',
  'common.done': 'Valmis',
  'common.goBack': 'Takaisin',

  // Errors
  'errors.generic': 'Jokin meni vikaan. Yritä uudelleen.',
  'errors.network': 'Palvelimeen ei saada yhteyttä. Tarkista yhteys ja yritä uudelleen.',
  'errors.sessionExpired': 'Istuntosi on vanhentunut. Kirjaudu uudelleen sisään.',
  'errors.notFound': 'Kohdetta ei löytynyt. Se on ehkä poistettu.',
  'errors.invalidInput': 'Osa tiedoista on virheellisiä. Tarkista ne ja yritä uudelleen.',
  'errors.server': 'Palvelimella tapahtui virhe. Yritä myöhemmin uudelleen.',
  'errors.rateLimited': 'Liian monta yritystä. Odota hetki ja yritä uudelleen.',

  // Tabs
  'tabs.home': 'Koti',
  'tabs.account': 'Tili',
  'tabs.settings': 'Asetukset',

  // Login & register
  'auth.displayName': 'Nimi',
  'auth.email': 'Sähköposti',
  'auth.password': 'Salasana',
  'auth.confirmPassword': 'Vahvista salasana',
  'auth.enterField': 'Syötä {field}',
  'auth.loginTitle': 'Kirjaudu sisään',
  'auth.login': 'Kirjaudu sisään',
  'auth.loggingIn': 'Kirjaudutaan...',
  'auth.register': 'Rekisteröidy',
  'auth.registerTitle': 'Rekisteröidy',
  'auth.createAccount': 'Luo tili',
  'auth.creatingAccount': 'Luodaan tiliä...',
  'auth.loginInstead': 'Kirjaudu sisään',
  'auth.enterEmailAndPassword': 'Syötä sähköposti ja salasana.',
  'auth.fillAllFields': 'Täytä kaikki kentät.',
  'auth.passwordsDoNotMatch': 'Salasanat eivät täsmää.',
  'auth.passwordLength': 'Salasanan on oltava 8–128 merkkiä pitkä.',
  'auth.accountCreated': 'Tili luotiin onnistuneesti.',
  'auth.loginFailed': 'Kirjautuminen epäonnistui',
  'auth.registrationFailed': 'Rekisteröityminen epäonnistui',
  'auth.invalidCredentials': 'Virheellinen sähköposti tai salasana.',
  'auth.emailTaken': 'Tällä sähköpostilla on jo tili.',
  'auth.invalidEmail': 'Syötä kelvollinen sähköpostiosoite.',
  'auth.userLimitReached': 'Uusia tilejä ei voi luoda juuri nyt. Kysy opettajalta.',

  // Home
  'home.title': 'Koti',
  'home.previousWorkouts': 'Aiemmat treenit',
  'home.noWorkouts': 'Ei vielä treenejä. Aloita ensimmäinen alta.',
  'home.yourProgress': 'Kehityksesi',
  'home.details': 'Lisätiedot ›',
  'home.openProgress': 'Avaa kehityksen tiedot',
  'home.startWorkout': 'Aloita uusi treeni',

  // Workout card
  'workoutCard.movements': '{date} · {count} liikettä',
  'workoutCard.movements_one': '{date} · {count} liike',
  'workoutCard.tapToEdit': 'Muokkaa treeniä napauttamalla',

  // Movement card
  'movementCard.details': '{weight} kg · {sets} sarjaa · {reps} toistoa',

  // Workout form (new & edit)
  'workout.newTitle': 'Uusi treeni',
  'workout.editTitle': 'Muokkaa treeniä',
  'workout.date': 'Päivämäärä',
  'workout.name': 'Nimi',
  'workout.namePlaceholder': 'Syötä treenin nimi',
  'workout.movements': 'Liikkeet',
  'workout.movementCount': '{count} liikettä',
  'workout.movementCount_one': '{count} liike',
  'workout.noMovements': 'Tässä treenissä ei ole liikkeitä.',
  'workout.addMovement': 'Lisää liike',
  'workout.delete': 'Poista treeni',
  'workout.deleteConfirmTitle': 'Poistetaanko treeni?',
  'workout.deleteConfirmMessage': 'Treeni ja kaikki sen liikkeet poistetaan.',
  'workout.confirmNew': 'Vahvista uusi treeni',
  'workout.missingInfo': 'Puuttuvia tietoja',
  'workout.enterName': 'Syötä treenin nimi.',
  'workout.enterNameAndDate': 'Syötä treenin nimi ja päivämäärä.',
  'workout.idMissing': 'Treenin tunniste puuttuu.',
  'workout.loadFailed': 'Treenin lataaminen epäonnistui',
  'workout.createFailed': 'Treenin luominen epäonnistui',
  'workout.updateFailed': 'Treenin päivittäminen epäonnistui',
  'workout.deleteFailed': 'Treenin poistaminen epäonnistui',

  // Movement form (new & edit)
  'movement.newTitle': 'Uusi liike',
  'movement.editTitle': 'Muokkaa liikettä',
  'movement.type': 'Liikkeen tyyppi',
  'movement.addType': 'Lisää liiketyyppi',
  'movement.weight': 'Paino',
  'movement.sets': 'Sarjat',
  'movement.reps': 'Toistot',
  'movement.delete': 'Poista liike',
  'movement.deleteConfirm': 'Haluatko varmasti poistaa tämän liikkeen?',
  'movement.invalidTitle': 'Virheellisiä tietoja',
  'movement.invalidMessage': 'Syötä kelvolliset liikkeen tiedot.',
  'movement.workoutNotFoundTitle': 'Treeniä ei löytynyt',
  'movement.workoutNotFoundMessage': 'Luo tai valitse treeni ennen liikkeen lisäämistä.',
  'movement.idsMissing': 'Treenin tai liikkeen tunniste puuttuu.',
  'movement.saveFailed': 'Liikkeen tallentaminen epäonnistui',
  'movement.updateFailed': 'Liikkeen päivittäminen epäonnistui',
  'movement.deleteFailed': 'Liikkeen poistaminen epäonnistui',

  // New movement type
  'movementType.newTitle': 'Uusi tyyppi',
  'movementType.name': 'Nimi',
  'movementType.placeholder': 'Syötä liiketyyppi',
  'movementType.missingTitle': 'Nimi puuttuu',
  'movementType.missingMessage': 'Syötä liiketyypin nimi.',
  'movementType.tooLongTitle': 'Nimi on liian pitkä',
  'movementType.tooLongMessage': 'Liiketyypin nimi saa olla enintään 60 merkkiä.',
  'movementType.saveFailed': 'Liiketyypin tallentaminen epäonnistui',
  'movementType.saveLabel': 'Tallenna liiketyyppi',

  // Built-in movement types (stored in English, translated for display)
  'movementTypes.Bench Press': 'Penkkipunnerrus',
  'movementTypes.Squat': 'Kyykky',
  'movementTypes.Deadlift': 'Maastaveto',
  'movementTypes.Shoulder Press': 'Pystypunnerrus',

  // Date field
  'date.select': 'Valitse päivämäärä',
  'date.tapToSelect': 'Valitse päivämäärä napauttamalla',

  // Progress (Home chart + Stats screen)
  'progress.title': 'Kehitys',
  'progress.movement': 'Liike',
  'progress.allMovements': 'Kaikki liikkeet',
  'progress.chartTitle': 'Kokonaisvolyymi (kg)',
  'progress.hint': 'Paino × sarjat × toistot treeniä kohden. Napauta pistettä nähdäksesi tiedot.',
  'progress.empty': 'Kirjaa vähintään kaksi treeniä liikkeineen nähdäksesi kehityksesi.',
  'progress.latest': 'Viimeisin',
  'progress.best': 'Paras',
  'progress.change': 'Muutos',
  'progress.open': 'Avaa {name}',

  // Account
  'account.title': 'Tili',
  'account.loggedInAs': 'Kirjautuneena käyttäjänä',
  'account.logout': 'Kirjaudu ulos',

  // Biometric unlock
  'biometrics.setting': 'Biometrinen lukitus',
  'biometrics.settingHint': 'Kysy {method} sovellusta avattaessa',
  'biometrics.notAvailable': 'Ei käytettävissä tällä laitteella',
  'biometrics.method.face': 'Face ID:tä',
  'biometrics.method.fingerprint': 'sormenjälkeä',
  'biometrics.method.other': 'biometristä tunnistusta',
  'biometrics.enablePrompt': 'Vahvista biometrisen lukituksen käyttöönotto',
  'biometrics.unlockPrompt': 'Avaa WorkoutApp',
  'biometrics.lockedTitle': 'WorkoutApp on lukittu',
  'biometrics.lockedMessage': 'Jatka käyttämällä {method}.',
  'biometrics.unlock': 'Avaa lukitus',
  'biometrics.logoutInstead': 'Kirjaudu ulos',

  // Settings
  'settings.title': 'Asetukset',
  'settings.language': 'Kieli',
  'settings.darkMode': 'Tumma tila',
};
