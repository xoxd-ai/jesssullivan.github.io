// The author data contract. defineAuthor() checks an author file when its
// module loads, so a bad file fails the build and the unit tests.
//
// An author is a credited name on this blog. It is not an account, a login or
// a fediverse actor. `fediverse` is shown as a plain link and nothing more.

export type AuthorLink = { label: string; url: string };

export type AuthorAvatar = {
	/** A site path under /images/authors/ or an existing site image. */
	src: string;
	alt: string;
	width: number;
	height: number;
	/** True while the image stands in for an avatar the author has not supplied. */
	placeholder?: boolean;
};

export type AuthorInput = {
	slug: string;
	name: string;
	/** One or two short sentences. Plain text. */
	bio: string;
	avatar: AuthorAvatar;
	links: AuthorLink[];
	/**
	 * The url schema.org Person nodes carry for this author. Defaults to the
	 * author page. Jess's is kept as the GitHub url her posts already publish.
	 */
	personUrl?: string;
	/** A fediverse handle and its profile url, shown as a link only. */
	fediverse?: { handle: string; url: string };
};

export type Author = Readonly<AuthorInput>;

export const SITE = 'https://transscendsurvival.org';

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const HANDLE = /^@[A-Za-z0-9_.-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const BIO_MAX = 280;

function requireHttps(url: string, where: string): void {
	if (!/^https:\/\/[^\s]+$/.test(url)) throw new Error(`${where}: the url must be https, got "${url}"`);
}

/** Validate an author and return it frozen. Throws with a message naming the fault. */
export function defineAuthor(input: AuthorInput): Author {
	const where = `author "${input.slug}"`;
	if (!SLUG.test(input.slug)) throw new Error(`${where}: the slug must be kebab case`);
	if (!input.name.trim()) throw new Error(`${where}: name is empty`);
	if (input.name !== input.name.trim()) throw new Error(`${where}: name has leading or trailing space`);
	if (!input.bio.trim()) throw new Error(`${where}: bio is empty`);
	if (input.bio.length > BIO_MAX) throw new Error(`${where}: bio is over ${BIO_MAX} characters`);
	if (/[<>]/.test(input.bio) || /[<>]/.test(input.name)) throw new Error(`${where}: name and bio are plain text`);

	const { avatar } = input;
	if (!/^\/images\/[A-Za-z0-9/._-]+\.(?:svg|png|jpe?g|webp)$/.test(avatar.src)) {
		throw new Error(`${where}: the avatar must be a site image path, got "${avatar.src}"`);
	}
	if (!avatar.alt.trim()) throw new Error(`${where}: the avatar needs alt text`);
	if (!(avatar.width > 0 && avatar.height > 0)) throw new Error(`${where}: the avatar needs a width and a height`);
	if (avatar.placeholder && !/placeholder/i.test(avatar.src)) {
		throw new Error(`${where}: a placeholder avatar file must say placeholder in its name`);
	}
	if (avatar.placeholder && !/placeholder/i.test(avatar.alt)) {
		throw new Error(`${where}: a placeholder avatar's alt text must say it is a placeholder`);
	}

	for (const link of input.links) {
		if (!link.label.trim()) throw new Error(`${where}: a link has no label`);
		requireHttps(link.url, where);
	}
	if (input.personUrl) requireHttps(input.personUrl, where);
	if (input.fediverse) {
		if (!HANDLE.test(input.fediverse.handle)) {
			throw new Error(`${where}: the fediverse handle must look like @name@host`);
		}
		requireHttps(input.fediverse.url, where);
	}

	return Object.freeze({ ...input });
}
