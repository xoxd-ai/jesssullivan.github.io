import { defineAuthor } from './schema';

// Kitpip is a credited name on Jess's posts (TIN-8594, "Credited name for
// now"). It is not an account, a login or a fediverse actor. The bio says only
// what Jess has said. The avatar is a placeholder until Jess supplies the file.
export default defineAuthor({
	slug: 'kitpip',
	name: 'Kitpip',
	bio: 'A credited co-author.',
	avatar: {
		src: '/images/authors/kitpip-placeholder.svg',
		alt: 'Placeholder avatar for Kitpip: a plain grey circle',
		width: 96,
		height: 96,
		placeholder: true,
	},
	links: [],
});
