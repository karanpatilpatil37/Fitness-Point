import type { GymData, LangMode } from '../types/gym';
import { translateText } from './hindi';
import heroMainImg from '../assets/images/gym_hero_main_1798438995663.jpg';
import strengthFloorImg from '../assets/images/gym_strength_zone_1798438994892.jpg';
import cardioStudioImg from '../assets/images/gym_cardio_studio_1798438995894.jpg';
import battleRopesImg from '../assets/images/gym_battle_ropes_1798439013920.jpg';
import dumbbellsRackImg from '../assets/images/gym_dumbbells_rack_1798439013837.jpg';
import personalCoachImg from '../assets/images/gym_personal_coach_1798439015624.jpg';
import mobilityZoneImg from '../assets/images/gym_mobility_zone_1798439016150.jpg';
import equipmentZoneImg from '../assets/images/gym_equipment_zone_1798440086327.jpg';
import powerRacksImg from '../assets/images/gym_power_racks_1798440088032.jpg';
import runningTrackImg from '../assets/images/gym_running_track_1798440088078.jpg';
import backStrengthImg from '../assets/images/gym_back_strength_1798440087935.jpg';
import fatlossProgressImg from '../assets/images/gym_fatloss_progress_1798440087985.jpg';
import coachStrengthImg from '../assets/images/coach_strength_male_1798440112247.jpg';
import coachCardioImg from '../assets/images/coach_cardio_female_1798440111292.jpg';
import coachGuideImg from '../assets/images/coach_guide_male_1798440112077.jpg';
import coachWellnessImg from '../assets/images/coach_wellness_female_1798440114199.jpg';

export const IMG_LOCAL: Record<string, string> = {
  hero_main: heroMainImg,
  strength_floor: strengthFloorImg,
  cardio_studio: cardioStudioImg,
  battle_ropes: battleRopesImg,
  dumbbells_rack: dumbbellsRackImg,
  personal_coach: personalCoachImg,
  mobility_zone: mobilityZoneImg,
  couple: heroMainImg,
  gym: equipmentZoneImg,
  gymL: strengthFloorImg,
  gymR: powerRacksImg,
  man: dumbbellsRackImg,
  woman: personalCoachImg,
  treadmill: runningTrackImg,
  yoga: mobilityZoneImg,
  rope: battleRopesImg,
  back: backStrengthImg,
  tape: fatlossProgressImg,
  t_strength: coachStrengthImg,
  t_cardio: coachCardioImg,
  t_guide: coachGuideImg,
  t_wellness: coachWellnessImg,
};
export const IMG_POS: Record<string, string> = {
  hero_main: 'center 25%',
  couple: 'center 25%',
  battle_ropes: 'center 22%',
  dumbbells_rack: 'center 25%',
  personal_coach: 'center 18%',
  man: 'center 22%',
  woman: 'center 18%',
  t_strength: 'center 18%',
  t_cardio: 'center 18%',
  t_guide: 'center 18%',
  t_wellness: 'center 18%',
};

export const GALLERY_CAPTIONS: Record<string, string> = {
  strength_floor: 'Main training floor',
  hero_main: 'Unisex training space',
  cardio_studio: 'Cardio zone',
  mobility_zone: 'Core & flexibility',
  battle_ropes: 'Functional fitness',
  dumbbells_rack: 'Free weights rack',
  personal_coach: 'Personal coaching',
  back: 'Strength training',
  gymR: 'Power & rack area',
  treadmill: 'Stamina & running track',
  tape: 'Progress tracking',
  gym: 'Training equipment zone',
  couple: 'Unisex training space',
  yoga: 'Core & flexibility',
  rope: 'Functional fitness',
  woman: 'Personal coaching',
};

export const DEFAULT_DATA: GymData = {
  brand: 'Force Fitness Unisex Gym',
  tagline: 'Train Strong. Live Better. Feel Powerful.',
  intro:
    'Welcome to Force Fitness Unisex Gym — a motivating fitness space for women and men. Build strength, improve stamina and create healthy habits with a routine that works for you.',
  about:
    'Force Fitness Unisex Gym is designed around consistent movement, strength development and overall wellness. Whether you are starting your fitness journey or looking to improve your training routine, explore our sample facilities and programs. Speak with the gym team to confirm current equipment, trainer availability and membership details.',
  highlights: [
    'Unisex Workout Space',
    'Strength & Conditioning',
    'Cardio Fitness',
    'Beginner Friendly',
    'Goal-Based Training',
    'Healthy Lifestyle',
  ],
  facilities: [
    {
      name: 'Strength & Weight Training',
      desc: 'Build strength with progressive resistance exercises and a structured workout routine.',
      icon: '🏋️',
      image: 'strength_floor',
    },
    {
      name: 'Cardio Training Zone',
      desc: 'Improve stamina with walking, running and cardio-focused exercise sessions.',
      icon: '🏃',
      image: 'cardio_studio',
    },
    {
      name: 'Free Weights Area',
      desc: 'Practice controlled movements with dumbbells, plates and free-weight exercises.',
      icon: '💪',
      image: 'dumbbells_rack',
    },
    {
      name: 'Functional Fitness',
      desc: 'Work on balance, coordination, mobility and everyday movement patterns.',
      icon: '⚡',
      image: 'battle_ropes',
    },
    {
      name: 'Personal Training Guidance',
      desc: 'Ask about exercise form, workout planning and goal-oriented training support.',
      icon: '🎯',
      image: 'personal_coach',
    },
    {
      name: 'Unisex Fitness Environment',
      desc: 'A welcoming sample concept for women and men at different fitness levels.',
      icon: '🤝',
      image: 'hero_main',
    },
  ],
  programs: [
    {
      name: 'Weight Training',
      desc: 'A sample resistance-training program focused on major muscle groups.',
      level: 'Beginner to Advanced',
      icon: '🏋️',
      image: 'gymR',
    },
    {
      name: 'Fat Loss & Conditioning',
      desc: 'Combine cardio, strength and sustainable activity habits for your goals.',
      level: 'All Levels',
      icon: '🔥',
      image: 'tape',
    },
    {
      name: 'Muscle Building',
      desc: 'Progressive strength sessions with recovery and consistency in mind.',
      level: 'Intermediate',
      icon: '💪',
      image: 'back',
    },
    {
      name: 'Cardio & Endurance',
      desc: 'Improve workout capacity with gradual cardio and conditioning sessions.',
      level: 'All Levels',
      icon: '🏃',
      image: 'cardio_studio',
    },
    {
      name: 'Core & Flexibility',
      desc: 'Develop core stability, mobility and movement control.',
      level: 'Beginner Friendly',
      icon: '🧘',
      image: 'mobility_zone',
    },
    {
      name: 'Personal Fitness Plan',
      desc: 'Ask the gym team about a routine matched to your individual goals.',
      level: 'By Consultation',
      icon: '🎯',
      image: 'dumbbells_rack',
    },
  ],
  plans: [
    {
      name: 'Monthly Starter',
      price: '₹999',
      duration: '1 Month • Sample Price',
      icon: '🏋️',
      features: [
        'Gym access as per schedule',
        'Basic workout orientation',
        'Beginner routine guidance',
        'Member support',
      ],
    },
    {
      name: 'Quarterly Fitness',
      price: '₹2,499',
      duration: '3 Months • Sample Price',
      popular: true,
      badgeText: 'Popular Plan',
      icon: '🏆',
      features: [
        'Three-month membership concept',
        'Workout routine guidance',
        'Progress review discussion',
        'Great for building consistency',
      ],
    },
    {
      name: 'Annual Strength',
      price: '₹7,999',
      duration: '12 Months • Sample Price',
      icon: '💪',
      features: [
        'Annual membership concept',
        'Long-term fitness planning',
        'Routine review guidance',
        'Best for consistent training',
      ],
    },
  ],
  trainers: [
    {
      name: 'Strength Coach',
      role: 'Strength & Weight Training',
      initials: 'SC',
      image: 't_strength',
      bio: 'Sample trainer profile. Replace with the actual trainer name, photo and qualifications.',
    },
    {
      name: 'Cardio Coach',
      role: 'Cardio & Conditioning',
      initials: 'CC',
      image: 't_cardio',
      bio: 'Sample trainer profile. Replace with the actual trainer name, photo and qualifications.',
    },
    {
      name: 'Fitness Guide',
      role: 'Beginner Fitness',
      initials: 'FG',
      image: 't_guide',
      bio: 'Sample trainer profile. Replace with the actual trainer name, photo and qualifications.',
    },
    {
      name: 'Wellness Coach',
      role: 'Mobility & Core',
      initials: 'WC',
      image: 't_wellness',
      bio: 'Sample trainer profile. Replace with the actual trainer name, photo and qualifications.',
    },
  ],
  gallery: [
    { key: 'strength_floor', caption: 'Main training floor' },
    { key: 'hero_main', caption: 'Unisex training space' },
    { key: 'cardio_studio', caption: 'Cardio zone' },
    { key: 'mobility_zone', caption: 'Core & flexibility' },
    { key: 'battle_ropes', caption: 'Functional fitness' },
    { key: 'dumbbells_rack', caption: 'Free weights rack' },
    { key: 'personal_coach', caption: 'Personal coaching' },
    { key: 'back', caption: 'Strength training' },
    { key: 'gymR', caption: 'Power & rack area' },
    { key: 'treadmill', caption: 'Stamina & running track' },
    { key: 'tape', caption: 'Progress tracking' },
    { key: 'gym', caption: 'Training equipment zone' },
  ],
  rules: [
    'Warm up before starting your workout and cool down after training.',
    'Wipe down benches and equipment after use.',
    'Return dumbbells, plates and accessories to their proper place.',
    'Use equipment responsibly and ask for help if you are unsure.',
    'Wear suitable workout clothing and clean training shoes.',
    'Respect every member and maintain a friendly environment.',
    'Stay hydrated and take appropriate rest breaks.',
    'Stop exercising if you feel unwell, dizzy or experience pain.',
  ],
  hours: [
    ['Monday', '6:00 AM – 11:00 AM', '5:00 PM – 10:00 PM'],
    ['Tuesday', '6:00 AM – 11:00 AM', '5:00 PM – 10:00 PM'],
    ['Wednesday', '6:00 AM – 11:00 AM', '5:00 PM – 10:00 PM'],
    ['Thursday', '6:00 AM – 11:00 AM', '5:00 PM – 10:00 PM'],
    ['Friday', '6:00 AM – 11:00 AM', '5:00 PM – 10:00 PM'],
    ['Saturday', '6:00 AM – 11:00 AM', '5:00 PM – 10:00 PM'],
    ['Sunday', 'Closed', ''],
  ],
  address:
    'Shivgiri Chowk, Plot No. 1, Koradi Road, Opp. Hanuman Mandir, Om Nagar, Shambhu Nagar, Nagpur, Maharashtra 440014',
  phone: '+91 82087 31125',
  whatsapp: '918208731125',
  email: '',
  faqs: [
    [
      'Is Force Fitness Unisex Gym for women and men?',
      'Yes. This demo website presents the gym as a unisex fitness space. Confirm access and available facilities directly with the gym.',
    ],
    [
      'Are these membership prices final?',
      'No. The prices shown are sample/demo prices only. Replace them with your actual membership fees before publishing.',
    ],
    [
      'Can beginners join?',
      'The sample programs include beginner-friendly options. Ask the gym team about an appropriate starting routine.',
    ],
    [
      'Do you provide personal training?',
      'This demo lists personal fitness guidance as a program. Confirm trainer availability and charges with the gym.',
    ],
    [
      'What should I bring?',
      'Comfortable sportswear, suitable shoes and drinking water are a good starting point. Ask the gym about any additional requirements.',
    ],
    [
      'How can I book a visit?',
      'Use the enquiry form on this page. Your enquiry is saved securely to our system.',
    ],
  ],
  heroBadge: '🔥 Welcome to Force Fitness Unisex Gym',
  heroHeadline: 'Train Hard. Stay Strong. Live Better.',
  heroCtaLabel: 'Join Now →',
  heroCtaUrl: '#plans',
  heroImage: '/src/assets/images/gym_hero_main_1798438995663.jpg',
  latitude: '21.19874',
  longitude: '79.082746',
  googlePlaceId: 'ChIJyXVYUR7B1DsRPND1Jk1GP8I',
  googleMapsUrl: '',
  videoSrc: 'https://assets.mixkit.co/videos/52109/52109-720.mp4',
  videoPoster: 'https://assets.mixkit.co/videos/52109/52109-thumb-720-0.jpg',
  youtubeId: '',
  showAnnouncement: false,
  announcementText: '',
  offerBannerText: '',
  sectionAnnouncements: [],
  sectionOffers: [],
  isMaintenance: false,
};

export const BENEFITS_DATA = [
  {
    icon: '💪',
    title: 'Strength & Fitness',
    desc: 'Resistance and functional training help build strength and muscular endurance over time.',
  },
  {
    icon: '❤️',
    title: 'Cardiovascular Health',
    desc: 'Regular cardio supports heart health, stamina, and daily energy levels.',
  },
  {
    icon: '🧘',
    title: 'Flexibility & Mobility',
    desc: 'Mobility-focused training improves movement quality and reduces stiffness.',
  },
  {
    icon: '⚡',
    title: 'General Wellness',
    desc: 'Exercise supports mood, sleep quality, and a balanced lifestyle.',
  },
  {
    icon: '🌱',
    title: 'Healthy Lifestyle',
    desc: 'Consistent workouts encourage healthier daily habits and routine discipline.',
  },
  {
    icon: '🎯',
    title: 'Goal-Oriented',
    desc: 'Trackable plans help you stay motivated toward measurable personal goals.',
  },
];

export const WORKOUT_EXERCISES: Record<string, string[]> = {
  fullA: [
    'Goblet / Barbell Squat',
    'Dumbbell Bench Press',
    'Seated Cable Row',
    'Dumbbell Shoulder Press',
    'Plank|3 × 30–45 sec',
  ],
  fullB: [
    'Romanian Deadlift',
    'Incline Dumbbell Press',
    'Lat Pulldown',
    'Walking Lunges',
    'Biceps Curl + Triceps Pushdown',
  ],
  upper: [
    'Bench Press',
    'Lat Pulldown',
    'Shoulder Press',
    'Seated Cable Row',
    'Biceps Curl',
    'Triceps Pushdown',
  ],
  lower: [
    'Barbell / Goblet Squat',
    'Romanian Deadlift',
    'Leg Press',
    'Walking Lunges',
    'Calf Raise',
    'Plank|3 × 30–45 sec',
  ],
  push: [
    'Bench Press',
    'Incline Dumbbell Press',
    'Shoulder Press',
    'Lateral Raise',
    'Triceps Pushdown',
    'Chest Fly',
  ],
  pull: [
    'Lat Pulldown',
    'Seated Cable Row',
    'Face Pull',
    'Biceps Curl',
    'Hammer Curl',
    'Back Extension',
  ],
  legs: [
    'Barbell / Goblet Squat',
    'Romanian Deadlift',
    'Leg Press',
    'Leg Curl',
    'Calf Raise',
    'Plank|3 × 30–45 sec',
  ],
  cardio: [
    'Treadmill / Cycle intervals|25–30 min',
    'Plank|3 × 30–45 sec',
    'Leg Raises|3 × 12–15',
    'Russian Twist|3 × 20',
  ],
};

export const WORKOUT_SPLITS: Record<number, Array<[string, string | null, string | null]>> = {
  3: [
    ['Mon', 'fullA', 'Full Body A'],
    ['Wed', 'fullB', 'Full Body B'],
    ['Fri', 'fullA', 'Full Body A'],
  ],
  4: [
    ['Mon', 'upper', 'Upper Body'],
    ['Tue', 'lower', 'Lower Body'],
    ['Thu', 'upper', 'Upper Body'],
    ['Fri', 'lower', 'Lower Body'],
  ],
  5: [
    ['Mon', 'push', 'Push'],
    ['Tue', 'pull', 'Pull'],
    ['Wed', 'legs', 'Legs'],
    ['Fri', 'upper', 'Upper Body'],
    ['Sat', null, null],
  ],
};

export function t(lang: LangMode, text: string): string {
  return translateText(text, lang);
}
