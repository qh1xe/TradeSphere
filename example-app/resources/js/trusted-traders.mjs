export async function trustedTraders(client) {
    try {
        const {data, error} = await client.rpc('trusted_traders');
        return error ? null : new Set((data || []).map(row => row.user_id));
    } catch { return null; }
}

export async function setTrustedTrader(client, userId, trusted) {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId) || typeof trusted !== 'boolean') throw new Error('Choose an existing trader.');
    const {error} = await client.rpc('set_trusted_trader', {p_user_id:userId, p_trusted:trusted});
    if (error) throw new Error('Trusted trader status could not be saved. Check your staff permissions and database setup.');
}

export function trustedTraderBadge() {
    const badge = document.createElement('span');
    badge.className='verified-staff-badge trusted-trader-badge';
    badge.title='Trusted trader approved by TradeSphere staff';
    const check=document.createElement('span'); check.textContent='✓'; check.setAttribute('aria-hidden','true');
    badge.append(check,' Trusted trader');
    return badge;
}
