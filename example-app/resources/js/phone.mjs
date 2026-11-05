import { parsePhoneNumberFromString, getCountries, getCountryCallingCode } from 'libphonenumber-js/max';

export { getCountries, getCountryCallingCode };

export function phoneCountry(value) {
    return parsePhoneNumberFromString(value || '', { extract: false })?.country || '';
}

export function normalizePhone(value, country) {
    if (country !== undefined && !getCountries().includes(country)) {
        throw new Error('Select your country before entering a phone number.');
    }
    const parsed = parsePhoneNumberFromString(value.trim(), { defaultCountry: country, extract: false });
    if (!parsed?.isValid() || parsed.ext) {
        throw new Error('Enter a valid phone number for your selected country, without an extension.');
    }
    if (country && parsed.country !== country) {
        throw new Error('This phone number does not match your selected country. Check the country or phone number.');
    }
    return parsed.number;
}

export function populateCountries(select, selected = '') {
    const names = new Intl.DisplayNames(['en'], { type: 'region' });
    const countries = getCountries().map(code => ({ code, name: names.of(code) }));
    countries.sort((a, b) => a.name.localeCompare(b.name));
    select.replaceChildren(new Option('Select your country', ''));
    for (const { code, name } of countries) select.add(new Option(`${name} (+${getCountryCallingCode(code)})`, code));
    select.value = selected;
}
