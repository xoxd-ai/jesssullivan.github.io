import { defineAuthor } from './schema';

// Every fact here is already on the site: the name and avatar from the
// profile sidebar, the bio from its one-line summary, the links from /about.
export default defineAuthor({
	slug: 'jesssullivan',
	name: 'Jess Sullivan',
	bio: 'Full stack engineer, musician, birdwatcher.',
	avatar: { src: '/images/profile-avatar.jpg', alt: 'Jess Sullivan', width: 460, height: 460 },
	links: [
		{ label: 'About', url: 'https://transscendsurvival.org/about' },
		{ label: 'GitHub', url: 'https://github.com/Jesssullivan' },
	],
	personUrl: 'https://github.com/Jesssullivan',
});
