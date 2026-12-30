/* Blog posts. Add a post at the top of the list and it appears on /blog.
 * body: a string is a paragraph, { h } a heading, { l } a list. */
import { OFFERS } from './viva.js';

const [early, standard] = OFFERS;
export const POSTS = [
  { id: 'choose-an-activity', c: 'workshops', title: 'How to choose a Viva activity for your child', date: '2026-12-30', img: '/viva/hero-workshops.webp', pos: '50% 20%', intro: 'Start with what your child already enjoys, then check the grade and the format.',
    body: ['With so many activities open, the hardest part can be picking one. Three questions make it easier.',
      { h: 'What does your child do without being asked?' }, 'A child who hums all day may enjoy the stage. One who takes things apart may prefer a workshop. Viva has room for both, so follow the interest they already have.',
      { h: 'Alone or with friends?' }, 'Solo activities suit children who like to prepare in their own time. Pairs and groups suit those who find confidence in company. Every activity card shows how it is entered.',
      { h: 'Which grade or age group?' }, 'On the Events page, set Eligibility to grade or age. The list then shows only what your child can enter. Age is counted on the day of the event.',
      { l: ['Playschool to Grade II: look at Junior Stars Ensemble.', 'Grades I to III: Junior Championship has smaller teams and simpler rules.', 'Grade V and above: quizzes, debates, films and pitches open up.'] },
      'If two activities appeal, check the dates and venues on each page before deciding.'], to: ['Find an activity', '/events'] },
  { id: 'how-registration-works', c: 'sports', title: 'How registration works, step by step', date: '2026-12-30', img: '/viva/hero-medal.webp', pos: '50% 20%', intro: 'What to keep ready, who registers a team and how early offers work.',
    body: ['Registration takes a few minutes if you have the details ready.',
      { h: 'Before you start' }, { l: ['The participant’s full name and date of birth.', 'Their ENR, G.R. or roll number.', 'The school’s name and address.'] },
      { h: 'The steps' }, 'Open an activity, select a venue and one or more variants, then Register. Enter the school or academy details, then the player details for each variant. Review everything on the last screen and register. Your pass is saved in My Bookings.',
      { h: 'Who registers a team?' }, 'School team sports are registered by a coach or teacher. Pairs, stage groups and solo activities can be registered from any Viva account.',
      { h: 'Registering early costs less' }, `${early.name} takes ${early.off}% off until ${early.until} days before registration closes. ${standard.name} takes ${standard.off}% off until ${standard.until} days before. After that the full fee applies. Each venue shows its own dates.`], to: ['View activities', '/events'] },
  { id: 'ready-for-event-day', c: 'stars', title: 'Getting ready for event day', date: '2026-12-30', img: '/viva/act-karate.webp', pos: '50% 20%', intro: 'A short checklist for the evening before and the morning itself.',
    body: ['A calm morning helps more than one last practice.',
      { h: 'The evening before' }, { l: ['Read the rules on the activity page together.', 'Pack the kit, costume or materials the activity asks for.', 'Check the venue, the time and how long the journey takes.', 'Keep the pass in My Bookings ready to show.'] },
      { h: 'On the day' }, { l: ['Eat something light and carry water.', 'Arrive early enough to find the venue and settle in.', 'Warm up before a sport or a performance.'] },
      { h: 'Afterwards' }, 'Ask what they enjoyed before you ask how they placed. Results and school rankings appear on the LeaderBoard.'], to: ['Open the schedule', '/schedule'] },
  { id: 'family-fiesta', c: 'family', title: 'Family Fiesta: events for parents and grandparents', date: '2026-12-30', img: '/viva/hero-family.webp', pos: '50% 40%', intro: 'Viva is not only for students. Here is how the rest of the family can join in.',
    body: ['Family Fiesta gives parents and grandparents events of their own.',
      { h: 'For grandparents' }, 'Golden Voices is a singing event, and Viva Dance League has a group for grandparents. Look Alike pairs a grandparent with a grandchild, and Timeless Walk is a vintage ramp walk.',
      { h: 'For parents' }, 'Parents can sing in Golden Voices, dance in Viva Dance League, cook in Le Chef De Cuisine or join a Retro Antakshari team.',
      { h: 'Parent and child together' }, 'In many solo activities for school grades, a parent can choose “My child and me” when registering, and both take part.'], to: ['View Family Fiesta', '/events?programme=family'] },
];
