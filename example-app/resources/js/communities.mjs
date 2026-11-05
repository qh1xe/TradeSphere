export const defaultCommunities = [{slug:'nasdaq',name:'Nasdaq'}, {slug:'forex',name:'Forex'}, {slug:'beginners',name:'Beginners'}];
export function communityName(value) {
    const name = value.trim().replace(/\s+/g, ' ');
    if (name.length < 3 || name.length > 50 || !/^[A-Za-z0-9]+([ -][A-Za-z0-9]+)*$/.test(name)) {
        throw new Error('Use 3–50 letters, numbers, spaces or single hyphens.');
    }
    return {name, slug:name.toLowerCase().replace(/[ -]+/g,'-')};
}
export async function createCommunity(client, user, value) {
    if (!user) throw new Error('Sign in to create a community.');
    const community = communityName(value);
    const {data,error} = await client.from('communities').insert({...community,created_by:user.id}).select('slug,name').single();
    if (!error) return data;
    if (error.code === '23505') {
        const existing = await client.from('communities').select('slug,name').eq('slug',community.slug).single();
        if (!existing.error) return existing.data;
    }
    if (error.code === '42501') throw new Error('Your account cannot create communities right now.');
    throw new Error('The community could not be created. Please try again.');
}
