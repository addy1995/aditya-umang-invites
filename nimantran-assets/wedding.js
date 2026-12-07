const hotel = {
  name: 'Delite Sarovar Portico',
  address: 'Plot No. 17–18, Neelam Bata Road, AC Nagar, New Industrial Township, Faridabad, Haryana 121001',
  map: 'https://maps.app.goo.gl/Hc4TM2345s1sSKup9?g_st=ic'
};

const weddingVenue = {
  name: 'The Swaram by SK',
  address: 'Plot No. 23, Riwajpur, opposite Puri Aman Villa, Sector 89, Faridabad, Haryana 121002',
  map: 'https://maps.app.goo.gl/ub3n2jbe5FNJ97rd9?g_st=ic'
};

const baraatDeparture = '2027-01-18T17:15:00+05:30';
const baraatArrival = '2027-01-18T19:00:00+05:30';
const weddingDate = baraatArrival.slice(0, 10);

const cocktail = {
  kind: 'sangeet',
  start: '2027-01-17T19:00:00+05:30',
  venue: hotel.name,
  place: hotel.address,
  map: hotel.map
};

const jaiMala = {
  kind: 'mandap',
  title: 'Jai Mala',
  start: '2027-01-18T20:15:00+05:30',
  venue: weddingVenue.name,
  place: weddingVenue.address,
  map: weddingVenue.map
};

const laavan = {
  kind: 'vows',
  title: 'Laavan',
  start: '2027-01-18T21:15:00+05:30',
  timeLabel: 'taaron ke chhaon mai',
  venue: weddingVenue.name,
  place: weddingVenue.address,
  map: weddingVenue.map
};

const celebrations = [
  {
    ...cocktail,
    title: 'Ring Ceremony & Cocktail Night',
    local: 'सगाई',
    blurb: 'Join us for the ring ceremony and a celebration with family and friends.'
  },
  {
    kind: 'haldi',
    title: 'Haldi followed by lunch',
    local: 'हल्दी',
    start: '2027-01-18T11:15:00+05:30',
    venue: hotel.name,
    place: hotel.address,
    map: hotel.map
  },
  {
    kind: 'mandap',
    title: 'Sehrabandi',
    start: '2027-01-18T16:15:00+05:30',
    venue: hotel.name,
    place: hotel.address,
    map: hotel.map
  },
  {
    kind: 'baraat',
    title: 'Baraat departure',
    start: baraatDeparture,
    venue: hotel.name,
    place: hotel.address,
    map: hotel.map,
    note: '(Baraat arrival around 7:00 PM at The Swaram by SK)'
  },
  jaiMala,
  laavan
];

const brideHome = {
  venue: 'Bride’s home',
  place: 'House No. 78, Sector 9, Faridabad',
  map: 'https://maps.app.goo.gl/ztaHYJVT7gSah1WEA?g_st=ic'
};

const brideCelebrations = [
  {
    kind: 'mehendi',
    title: 'Mehndi Ceremony',
    local: 'मेहंदी',
    start: '2027-01-16T00:00:00+05:30',
    dateOnly: true,
    ...brideHome
  },
  {
    kind: 'haldi',
    title: 'Haldi',
    local: 'हल्दी',
    start: '2027-01-17T11:15:00+05:30',
    includeInWeddingDayInvite: true,
    ...brideHome
  },
  { ...cocktail, title: 'Cocktail Party' },
  {
    kind: 'baraat',
    title: 'Baraat arrival',
    start: baraatArrival,
    venue: weddingVenue.name,
    place: weddingVenue.address,
    map: weddingVenue.map
  },
  jaiMala,
  laavan
];

const groomParents = 'Son of Mrs. Rashmi Arora & Mr. Rajiv Arora';
const groomGrandparents = 'Grandson of Late Kewal Krishan & Late Promila Arora';

const familyWishes = [
  'Malhotra family',
  'Suneja family',
  'Bhatia family',
  'Khanna family'
];

const essentials = [
  {
    icon: 'stay',
    title: 'Guest accommodation',
    text: 'Guests will stay at Delite Sarovar Portico, Faridabad. The Ring Ceremony & Cocktail Night, Haldi and Sehrabandi will take place there.'
  },
  {
    icon: 'gift',
    title: 'With best compliments from',
    text: familyWishes.map((name) => `• ${name}`).join('\n')
  }
];

export const invitationTitle = 'Aditya Arora & Umang Goyal · Wedding Invitation';
export const invitationDescription = 'Wedding invitation for Aditya Arora and Umang Goyal in Faridabad, 17–18 January 2027.';
export const weddingDayDescription = 'Wedding invitation for Aditya Arora and Umang Goyal in Faridabad on 18 January 2027.';
export const brideInvitationTitle = 'Umang Goyal & Aditya Arora · Wedding Invitation';
export const brideInvitationDescription = 'Wedding invitation for Umang Goyal and Aditya Arora in Faridabad, 16–18 January 2027.';
export const brideWeddingDayDescription = 'Wedding invitation for Umang Goyal and Aditya Arora in Faridabad, with Haldi on 17 January and the wedding on 18 January 2027.';

export function weddingFor(source, { weddingDayOnly = false, brideSide = false } = {}) {
  const separateElders = source.theme === 'himadri' || source.theme === 'lifafa';
  const family = separateElders ? { parents: groomParents, elders: groomGrandparents }
    : { parents: groomParents + '\n' + groomGrandparents };
  const { hi, tr, rsvp, ...design } = source;
  const schedule = brideSide ? brideCelebrations : celebrations;
  const ceremonies = weddingDayOnly
    ? schedule.filter(({ start, includeInWeddingDayInvite }) => includeInWeddingDayInvite || start.slice(0, 10) === weddingDate)
    : schedule;
  const guestNotes = brideSide ? [] : essentials;

  return {
    ...design,
    ...(design.theme === 'himadri' ? { music: 'royal' } : {}),
    slug: 'aditya-arora-umang-goyal-' + design.theme + (brideSide ? '-bride' : '') + (weddingDayOnly ? '-wedding-day' : ''),
    langs: design.langs ?? ['en', 'hi'],
    order: brideSide ? 'bride-first' : 'groom-first',
    groom: { name: 'Aditya', full: 'Aditya Arora', ...family },
    bride: {
      name: 'Umang',
      full: 'Umang Goyal',
      parents: 'Daughter of Mrs. Gunjan Goyal & Mr. Ravi Goyal',
      elders: 'Granddaughter of Late O.P. Goel & Late Rajrani Goel'
    },
    city: 'Faridabad',
    region: 'Haryana',
    hashtag: brideSide ? '#UmangWedsAditya' : '#AdityaWedsUmang',
    countdownTo: brideSide ? baraatArrival : baraatDeparture,
    shloka: '॥ श्री गणेशाय नमः ॥',
    shlokaMeaning: 'With the blessings of Shri Ganesha',
    invitation: 'With the blessings of our elders, we request the pleasure of your company at our wedding.',
    hosts: brideSide ? 'The Goyal & Arora families' : 'The Arora & Goyal families',
    ceremonies,
    essentials: weddingDayOnly ? guestNotes.filter(({ icon }) => icon !== 'stay') : guestNotes,
    story: [],
    custom: {
      ...design.custom,
      engagement: false,
      hideEssentials: false,
      ...(design.theme === 'himadri' ? { showElders: true, mainCeremonyKind: 'vows' } : {}),
      ...(ceremonies.every(({ start }) => start.slice(0, 10) === weddingDate)
        ? { calendarLegend: 'Circled: the wedding day.' }
        : {}),
    },
    blessingsOnly: true
  };
}
