export const en = {
  loading: 'Loading\u2026',
  cancel: 'Cancel',
  delete: 'Delete',
  deleting: 'Deleting\u2026',
  close: 'Close',
  done: 'Done',
  create: 'Create',
  creating: 'Creating\u2026',
  somethingWentWrong: 'Something went wrong. Please try again.',
  you: '(you)',

  appTitle: 'Has the Dog Pooped?',
  appSubtitle: "Track your dog's bathroom breaks and feeding schedule.",

  signInWithGoogle: 'Sign in with Google',
  redirecting: 'Redirecting\u2026',
  termsAgreement: 'By signing in you agree to our {{terms}} and {{privacy}}.',
  termsOfService: 'Terms of Service',
  privacyPolicy: 'Privacy Policy',

  hi: 'Hi, {{name}}!',
  signOut: 'Sign out',

  noDogs: 'You have no dogs yet. Add one or join with an invite code!',
  addDog: '\uD83D\uDC36 Add a Dog',
  addDogTitle: '\uD83D\uDC36 Add a Dog',
  dogNamePlaceholder: "Dog's name",
  joinWithInviteCode: '\uD83D\uDD17 Join with Invite Code',

  trackBathroomBreaks: "Track your dog's bathroom breaks.",
  hasDogPooped: 'Has {{name}} Pooped?',

  logPoop: 'Log Poop',
  logPoopButton: '\uD83D\uDCA9 Log Poop',
  loggingButton: 'Logging\u2026',
  timeLabel: 'Time',
  typeLabel: 'Type',
  notesLabel: 'Notes (optional)',
  notesPlaceholder: 'e.g. contains grass, unusual color\u2026',

  poopHistory: 'Poop History',
  noPoopEvents: 'No poop events logged yet. Log the first one above!',
  noMoreEntries: 'No more entries to load.',
  today: 'Today',
  yesterday: 'Yesterday',

  poopType_hard_constipated: 'Hard/Constipated',
  poopType_firm_normal: 'Firm/Normal',
  poopType_soft_runny: 'Soft/Runny',
  poopType_diarrhea: 'Diarrhea',

  deleteEntry: 'Delete this poop entry?',

  newDog: '+ New Dog',
  joinShort: '\uD83D\uDD17 Join',
  settings: 'Settings',

  settingsTitle: '\u2699\uFE0F Settings \u2014 {{name}}',
  membersSection: '\uD83D\uDC65 Members',
  inviteMember: '\uD83D\uDD17 Invite Member',
  deleteDog: '\uD83D\uDDD1\uFE0F Delete Dog',
  deleteDogConfirm: 'Delete {{name}}?',
  deleteDogWarning: 'This will permanently remove all entries and cannot be undone.',
  promoteToAdmin: 'Promote to Admin',
  downgradeToMember: 'Downgrade to Member',
  adminRole: '\u2B50 Admin',
  memberRole: 'Member',

  joinADog: '\uD83D\uDC3E Join a Dog',
  enterInviteCode: 'Enter the 8-digit invite code you received.',
  joinButton: 'Join',
  joiningButton: 'Joining\u2026',

  inviteTo: '\uD83D\uDD17 Invite to {{name}}',
  inviteCodeValid: 'The invite code is valid for 1 hour and can only be used once.',
  emailAddress: 'Email address',
  emailPlaceholder: 'friend@example.com',
  createInviteButton: 'Create Invite',
  shareCode: 'Share this code with {{email}}:',
  copied: '\u2713 Copied',
  copy: '\uD83D\uDCCB Copy',

  language: 'Language',
} as const;

export type Translations = typeof en;
