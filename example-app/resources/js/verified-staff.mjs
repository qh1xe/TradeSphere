export async function verifiedStaff(client) {
    try {
        const {data, error} = await client.rpc('verified_staff');
        return new Set(error ? [] : (data || []).map(row => row.user_id));
    } catch { return new Set(); }
}

export function staffBadge() {
    const badge = document.createElement('span');
    badge.className = 'verified-staff-badge';
    badge.title = 'Verified TradeSphere staff';
    const check = document.createElement('span');
    check.setAttribute('aria-hidden', 'true');
    check.textContent = '✓';
    badge.append(check, ' Verified staff');
    return badge;
}
