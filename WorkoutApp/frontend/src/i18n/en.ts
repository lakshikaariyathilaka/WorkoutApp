// English texts. This file defines every translation key; fi.ts must provide
// the same keys (TypeScript reports any missing ones).
//
// - {name} placeholders are filled in by t('key', { name: value }).
// - A key ending in "_one" is used instead of the base key when count === 1.
export const en = {
  // Common
  'common.error': 'Error',
  'common.success': 'Success',
  'common.cancel': 'Cancel',
  'common.delete': 'Delete',
  'common.done': 'Done',
  'common.goBack': 'Go back',

  // Errors
  'errors.generic': 'Something went wrong. Please try again.',
  'errors.network': 'Cannot reach the server. Check your connection and try again.',
  'errors.sessionExpired': 'Your session has expired. Please log in again.',
  'errors.notFound': 'The item was not found. It may have been deleted.',
  'errors.invalidInput': 'Some of the information is invalid. Please check it and try again.',
  'errors.server': 'The server ran into a problem. Please try again later.',
  'errors.rateLimited': 'Too many attempts. Wait a moment and try again.',

  // Tabs
  'tabs.home': 'Home',
  'tabs.account': 'Account',
  'tabs.settings': 'Settings',

  // Login & register
  'auth.displayName': 'Name',
  'auth.email': 'Email',
  'auth.password': 'Password',
  'auth.confirmPassword': 'Confirm Password',
  'auth.enterField': 'Enter {field}',
  'auth.loginTitle': 'Log In',
  'auth.login': 'Log In',
  'auth.loggingIn': 'Logging in...',
  'auth.register': 'Register',
  'auth.registerTitle': 'Register',
  'auth.createAccount': 'Create Account',
  'auth.creatingAccount': 'Creating Account...',
  'auth.loginInstead': 'Log In Instead',
  'auth.enterEmailAndPassword': 'Please enter email and password.',
  'auth.fillAllFields': 'Please fill in all fields.',
  'auth.passwordsDoNotMatch': 'Passwords do not match.',
  'auth.passwordLength': 'Password must be 8–128 characters long.',
  'auth.accountCreated': 'Account created successfully.',
  'auth.loginFailed': 'Login Failed',
  'auth.registrationFailed': 'Registration Failed',
  'auth.invalidCredentials': 'Invalid email or password.',
  'auth.emailTaken': 'An account with this email already exists.',
  'auth.invalidEmail': 'Please provide a valid email address.',
  'auth.userLimitReached': 'No more accounts can be created right now. Ask your teacher.',

  // Home
  'home.title': 'Home',
  'home.previousWorkouts': 'Previous workouts',
  'home.noWorkouts': 'No workouts yet. Start your first one below.',
  'home.yourProgress': 'Your Progress',
  'home.details': 'Details ›',
  'home.openProgress': 'Open progress details',
  'home.startWorkout': 'Start new workout',

  // Workout card
  'workoutCard.movements': '{date} · {count} movements',
  'workoutCard.movements_one': '{date} · {count} movement',
  'workoutCard.tapToEdit': 'Tap to edit workout',

  // Movement card
  'movementCard.details': '{weight} kg · {sets} sets · {reps} reps',

  // Workout form (new & edit)
  'workout.newTitle': 'New Workout',
  'workout.editTitle': 'Edit Workout',
  'workout.date': 'Date',
  'workout.name': 'Name',
  'workout.namePlaceholder': 'Enter workout name',
  'workout.movements': 'Movements',
  'workout.movementCount': '{count} movements',
  'workout.movementCount_one': '{count} movement',
  'workout.noMovements': 'No movements found for this workout.',
  'workout.addMovement': 'Add Movement',
  'workout.delete': 'Delete Workout',
  'workout.deleteConfirmTitle': 'Delete workout?',
  'workout.deleteConfirmMessage': 'This will delete the workout and all its movements.',
  'workout.confirmNew': 'Confirm new workout',
  'workout.missingInfo': 'Missing information',
  'workout.enterName': 'Please enter a workout name.',
  'workout.enterNameAndDate': 'Please enter a workout name and date.',
  'workout.idMissing': 'Workout ID is missing.',
  'workout.loadFailed': 'Unable to load workout',
  'workout.createFailed': 'Unable to create workout',
  'workout.updateFailed': 'Unable to update workout',
  'workout.deleteFailed': 'Unable to delete workout',

  // Movement form (new & edit)
  'movement.newTitle': 'New Movement',
  'movement.editTitle': 'Edit Movement',
  'movement.type': 'Movement Type',
  'movement.addType': 'Add Movement Type',
  'movement.weight': 'Weight',
  'movement.sets': 'Sets',
  'movement.reps': 'Reps',
  'movement.delete': 'Delete Movement',
  'movement.deleteConfirm': 'Are you sure you want to delete this movement?',
  'movement.invalidTitle': 'Invalid information',
  'movement.invalidMessage': 'Please enter valid movement details.',
  'movement.workoutNotFoundTitle': 'Workout not found',
  'movement.workoutNotFoundMessage': 'Please create or select a workout before adding a movement.',
  'movement.idsMissing': 'Workout or movement ID is missing.',
  'movement.saveFailed': 'Unable to save movement',
  'movement.updateFailed': 'Unable to update movement',
  'movement.deleteFailed': 'Unable to delete movement',

  // New movement type
  'movementType.newTitle': 'New Type',
  'movementType.name': 'Name',
  'movementType.placeholder': 'Enter movement type',
  'movementType.missingTitle': 'Missing name',
  'movementType.missingMessage': 'Please enter a movement type name.',
  'movementType.tooLongTitle': 'Name too long',
  'movementType.tooLongMessage': 'Movement type names must be 60 characters or fewer.',
  'movementType.saveFailed': 'Unable to save movement type',
  'movementType.saveLabel': 'Save movement type',

  // Built-in movement types (stored in English, translated for display)
  'movementTypes.Bench Press': 'Bench Press',
  'movementTypes.Squat': 'Squat',
  'movementTypes.Deadlift': 'Deadlift',
  'movementTypes.Shoulder Press': 'Shoulder Press',

  // Date field
  'date.select': 'Select Date',
  'date.tapToSelect': 'Tap to select date',

  // Progress (Home chart + Stats screen)
  'progress.title': 'Progress',
  'progress.movement': 'Movement',
  'progress.allMovements': 'All movements',
  'progress.chartTitle': 'Total volume (kg)',
  'progress.hint': 'Weight × sets × reps per workout. Tap a point for details.',
  'progress.empty': 'Log at least two workouts with movements to see your progress.',
  'progress.latest': 'Latest',
  'progress.best': 'Best',
  'progress.change': 'Change',
  'progress.open': 'Open {name}',

  // Account
  'account.title': 'Account',
  'account.loggedInAs': 'Logged in as',
  'account.logout': 'Log Out',

  // Biometric unlock
  'biometrics.setting': 'Biometric unlock',
  'biometrics.settingHint': 'Ask for {method} when the app opens',
  'biometrics.notAvailable': 'Not available on this device',
  'biometrics.method.face': 'Face ID',
  'biometrics.method.fingerprint': 'your fingerprint',
  'biometrics.method.other': 'biometrics',
  'biometrics.enablePrompt': 'Confirm to turn on biometric unlock',
  'biometrics.unlockPrompt': 'Unlock WorkoutApp',
  'biometrics.lockedTitle': 'WorkoutApp is locked',
  'biometrics.lockedMessage': 'Use {method} to continue.',
  'biometrics.unlock': 'Unlock',
  'biometrics.logoutInstead': 'Log out instead',

  // Settings
  'settings.title': 'Settings',
  'settings.language': 'Language',
  'settings.darkMode': 'Dark Mode',
};

export type TranslationKey = keyof typeof en;
export type Translations = Record<TranslationKey, string>;
