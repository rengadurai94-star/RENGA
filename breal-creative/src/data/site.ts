/** All editable site content lives here. */
import type { ImageName } from '../lib/images'

export const NAV = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'work', label: 'Work' },
  { id: 'contact', label: 'Contact' },
] as const

export const TAGLINE_TEXT = 'Be real. Be creative. Be different.'

/** PLACEHOLDERS: replace with the agency's real details before launch. */
export const CONTACT = {
  email: 'hello@brealcreative.com',
  phone: '+00 00000 00000',
  location: 'Your studio address, City',
  socials: [
    { label: 'Instagram', href: 'https://www.instagram.com/' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/' },
    { label: 'Behance', href: 'https://www.behance.net/' },
    { label: 'YouTube', href: 'https://www.youtube.com/' },
  ],
}

export type ServiceId = 'strategy' | 'identity' | 'graphic' | 'social' | 'performance' | 'content' | 'video' | 'films' | 'digital'
export type Service = { id: ServiceId; lines: string[]; blurb: string; scope: string[] }

export const SERVICES: Service[] = [
  { id: 'strategy', lines: ['Brand', 'Strategy'], blurb: 'We find the one position nobody else can hold, then plot every move that gets you there.', scope: ['Positioning', 'Audience insight', 'Messaging'] },
  { id: 'identity', lines: ['Branding &', 'Identity'], blurb: 'Names, marks and systems with enough character to be recognised with the logo covered up.', scope: ['Logo design', 'Visual systems', 'Guidelines'] },
  { id: 'graphic', lines: ['Graphic', 'Design'], blurb: 'Print, packaging and campaign graphics composed to stop a thumb or a passer-by.', scope: ['Campaign design', 'Packaging', 'Print'] },
  { id: 'social', lines: ['Social Media', 'Management'], blurb: 'Feeds people choose to follow: planned, designed, written and looked after every day.', scope: ['Content calendars', 'Creatives', 'Community'] },
  { id: 'performance', lines: ['Performance', 'Marketing'], blurb: 'Paid media run by people who care about the creative as much as the cost per click.', scope: ['Paid social', 'Search', 'Reporting'] },
  { id: 'content', lines: ['Content', 'Creation'], blurb: 'Words, stills and short-form with a point of view, made for the place they will be seen.', scope: ['Copywriting', 'Photography', 'Short-form'] },
  { id: 'video', lines: ['Video', 'Production'], blurb: 'From first frame to final grade, we shoot things you want to watch twice.', scope: ['Direction', 'Shoot', 'Edit & grade'] },
  { id: 'films', lines: ['Corporate', 'Films'], blurb: 'Company stories told like cinema, without the stock handshakes.', scope: ['Brand films', 'Culture films', 'Launches'] },
  { id: 'digital', lines: ['Digital', 'Experiences'], blurb: 'Websites and interactive pieces that react, surprise and still load fast.', scope: ['Websites', 'Interaction', 'Motion'] },
]

export type Project = { id: string; image: ImageName; title: string; category: string; idea: string; scope: string[]; alt: string }

/**
 * Studio concepts, one per discipline. They are self-initiated pieces, not client work:
 * swap in real case studies as they become available.
 */
export const PROJECTS: Project[] = [
  { id: 'roadside-manners', image: 'billboard', title: 'Roadside Manners', category: 'Advertising campaign', idea: 'One sentence, one colour, one enormous sheet of light. A roadside idea built to be read at speed and remembered at home.', scope: ['Concept', 'Art direction', 'Out of home'], alt: 'A glowing golden billboard in fog reading Don’t blend in, with a lone figure standing below it' },
  { id: 'the-hard-copy', image: 'identity', title: 'The Hard Copy', category: 'Brand identity', idea: 'An identity you can weigh in your hand: thick black stock, gilded edges and a mark that is cut, not printed.', scope: ['Logo system', 'Stationery', 'Finishing'], alt: 'A stack of thick black business cards with gold edges beside a large golden card carrying the letter B' },
  { id: 'glass-and-grain', image: 'lens', title: 'Glass & Grain', category: 'Video production', idea: 'A study in looking closely. Everything we shoot starts with what the lens leaves out.', scope: ['Direction', 'Cinematography', 'Grade'], alt: 'Close view into a black cinema lens engraved with B.Real Creative' },
  { id: 'not-for-everyone', image: 'phones', title: 'Not For Everyone', category: 'Social media creatives', idea: 'A series for the feed that behaves like a poster campaign. No filler, no trends, three frames you could not mistake for anyone else.', scope: ['Series design', 'Copy', 'Motion cut-downs'], alt: 'Three phones showing bold black, golden and white poster designs' },
  { id: 'amber-hour', image: 'bottle', title: 'Amber Hour', category: 'Commercial photography', idea: 'Product photography lit like a portrait: one hard key, raw stone and the liquid doing the rest.', scope: ['Set design', 'Lighting', 'Retouching'], alt: 'An amber perfume bottle on black stone beside a small gold sphere' },
  { id: 'the-only-seat', image: 'cinema', title: 'The Only Seat', category: 'Corporate film', idea: 'A company film should have a point of view. Ours starts with an empty theatre and the one seat that matters: the audience’s.', scope: ['Script', 'Production', 'Sound'], alt: 'An empty black cinema with a single golden seat facing a bright screen' },
  { id: 'other-way', image: 'arrows', title: 'The Other Way', category: 'Digital campaign', idea: 'Everyone is clicking in the same direction. A campaign about the value of turning round.', scope: ['Campaign idea', 'Paid social', 'Landing page'], alt: 'A field of black cursor arrows pointing up with one golden arrow pointing the opposite way' },
  { id: 'forge-ahead', image: 'browser', title: 'Forge Ahead', category: 'Website design', idea: 'An interface with depth, treated as stacked metal plates rather than a page. Big type first, everything else earns its place.', scope: ['UX & UI', 'Interaction', 'Build'], alt: 'Floating black, golden and white interface panels reading Forge ahead' },
]

export const BELIEFS = [
  { word: 'Real', topic: 'On brand building', text: 'We start with what is true about you. A brand built on a real story never has to shout to be believed.' },
  { word: 'Bold', topic: 'On creativity', text: 'Safe work disappears. We push an idea until it feels slightly dangerous, then we craft it until it feels inevitable.' },
  { word: 'Different', topic: 'On strategy', text: 'Strategy is deciding where not to compete. We find the space nobody owns and build your brand there.' },
] as const

export const PROCESS = [
  { name: 'Discover', text: 'We listen first. Your people, your customers, your category, and the thing everyone in the room has stopped noticing.', output: ['Workshops', 'Research', 'Audit'] },
  { name: 'Strategise', text: 'We turn what we heard into a single clear position, and decide what to say, to whom, and where.', output: ['Positioning', 'Messaging', 'Channel plan'] },
  { name: 'Create', text: 'We make a lot, keep a little, and refine what survives until it could only belong to you.', output: ['Concepts', 'Design system', 'Prototypes'] },
  { name: 'Execute', text: 'We shoot, build, write and launch, with the people who had the idea still in the room.', output: ['Production', 'Build', 'Launch'] },
  { name: 'Grow', text: 'We measure what moved, learn from what did not, and take it straight back to the start.', output: ['Reporting', 'Optimisation', 'Next idea'] },
] as const
