/* Sign-up roles, in the order shown in "Signing up as". */
export const ROLES = {
  student: { label: 'Student', hint: 'Applies to Playschool-Grade 12 students' },
  individual: { label: 'Individual' },
  teacher: { label: 'Teacher' },
  coach: { label: 'Coach' },
  schoolAdmin: { label: 'School Admin' },
  parent: { label: 'Parent' },
};

/* Roles allowed to do group (school team) registration. */
export const REGISTER_ROLES = ['coach', 'teacher', 'schoolAdmin'];

/* Roles that register their own child / themselves (one student per entry). */
export const FAMILY_ROLES = ['parent', 'student'];

/* Tournament registration by category (see accessOf in utils/helpers.js). */
/* Every account type may register for every activity, solo, pair or team. Shorten a list to limit that kind of activity. */
export const TEAM_ROLES = Object.keys(ROLES); // Pairs, groups and team sports
export const OPEN_TEAM_ROLES = Object.keys(ROLES); // Team sports marked open
export const INDIVIDUAL_ROLES = Object.keys(ROLES); // Individual activities
export const SINGLE_ENTRY_ROLES = ['parent', 'student', 'individual']; // one player per individual-sport registration

/* Roles that get the CSV bulk upload for player details. */
export const BULK_UPLOAD_ROLES = ['coach', 'teacher', 'schoolAdmin'];

export const registerRolesLabel = REGISTER_ROLES.map((r) => ROLES[r].label).join(' / ');
