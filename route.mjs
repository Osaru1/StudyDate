import { env, getChatGPTUser } from './runtime.mjs';
export const dynamic = 'force-dynamic';
const json = (v, status = 200) => Response.json(v, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
const id = () => crypto.randomUUID();
const now = () => new Date().toISOString();
function str(v, max = 200) { if (typeof v !== 'string')
    throw Error('Invalid text'); return v.trim().slice(0, max); }
function required(v, max = 200) { const s = str(v, max); if (!s)
    throw Error('Complete the required fields'); return s; }
function visibleProfile(p) { return { ...p, slots: JSON.parse(p.slots) }; }
function compatible(a, b) { return a === 'both' || b === 'both' || a === b; }
async function handler(req) {
    const db = env.DB;
    if (!db)
        return json({ error: 'Database is unavailable' }, 503);
    const user = await getChatGPTUser();
    const path = new URL(req.url).pathname.replace('/api/', '');
    if (path === 'me')
        return json({ user: user ? { id: user.userId, name: user.fullName || 'Student' } : null });
    if (!user)
        return json({ error: 'Sign in to continue' }, 401);
    const uid = user.userId;
    const q = (sql, ...args) => db.prepare(sql).bind(...args);
    const first = async (sql, ...args) => q(sql, ...args).first();
    const all = async (sql, ...args) => (await q(sql, ...args).all()).results;
    const member = async (team) => { const m = await first('SELECT * FROM members WHERE team=? AND user=?', team, uid); if (!m)
        throw new AccessError(); return m; };
    const event = (team, m, action, details) => q('INSERT INTO activity(id,team,actor,name,action,details,created) VALUES(?,?,?,?,?,?,?)', id(), team, uid, m.name, action, details, now());
    try {
        if (req.method === 'GET') {
            if (path === 'profile') {
                const p = await first('SELECT * FROM profiles WHERE id=?', uid);
                return json({ profile: p ? visibleProfile(p) : null });
            }
            if (path === 'matches') {
                const p = await first('SELECT * FROM profiles WHERE id=?', uid);
                if (!p)
                    return json({ matches: [] });
                const reserved = await all('SELECT user,slot FROM reservations WHERE slot>?', now());
                const busy = new Set(reserved.map(x => x.user + '|' + x.slot));
                const blocked = await all('SELECT actor,target FROM blocks WHERE actor=? OR target=?', uid, uid);
                const ban = new Set(blocked.map(x => x.actor === uid ? x.target : x.actor));
                const free = (u, s) => !busy.has(u + '|' + s) && !busy.has(u + '|' + new Date(+new Date(s) + 1800000).toISOString());
                const mine = JSON.parse(p.slots).filter((s) => s > now() && free(uid, s));
                const ps = await all('SELECT * FROM profiles WHERE id<>? AND visible=1 AND course=? LIMIT 200', uid, p.course);
                return json({ matches: ps.filter(x => !ban.has(x.id) && compatible(p.intent, x.intent)).map(x => ({ ...visibleProfile(x), shared: JSON.parse(x.slots).filter((s) => mine.includes(s) && free(x.id, s)), score: p.style === x.style ? 2 : 1 })).filter(x => x.shared.length).sort((a, b) => b.score - a.score || a.name.localeCompare(b.name)) });
            }
            if (path === 'sessions') {
                const rows = await all('SELECT b.*,ps.name AS senderName,pr.name AS receiverName FROM bookings b LEFT JOIN profiles ps ON ps.id=b.sender LEFT JOIN profiles pr ON pr.id=b.receiver WHERE sender=? OR receiver=? ORDER BY created DESC LIMIT 100', uid, uid);
                return json({ sessions: rows });
            }
            if (path === 'teams')
                return json({ teams: await all('SELECT t.id,t.name,t.created FROM teams t JOIN members m ON m.team=t.id WHERE m.user=? ORDER BY t.created', uid) });
            if (path === 'team') {
                const team = new URL(req.url).searchParams.get('id') || '';
                await member(team);
                return json({ team: await first('SELECT * FROM teams WHERE id=?', team), members: await all('SELECT * FROM members WHERE team=?', team), tasks: await all('SELECT * FROM tasks WHERE team=? ORDER BY created DESC', team), meetings: await all('SELECT * FROM meetings WHERE team=? ORDER BY held DESC', team), activity: await all('SELECT * FROM activity WHERE team=? ORDER BY created DESC LIMIT 250', team) });
            }
            return json({ error: 'Not found' }, 404);
        }
        if (req.method !== 'POST')
            return json({ error: 'Method not allowed' }, 405);
        if (req.headers.get('origin') !== new URL(req.url).origin)
            return json({ error: 'Cross-origin writes are not allowed' }, 403);
        if (!req.headers.get('content-type')?.includes('application/json'))
            return json({ error: 'JSON required' }, 415);
        if (Number(req.headers.get('content-length') || 0) > 20000)
            return json({ error: 'Request too large' }, 413);
        const raw = await req.text();
        if (raw.length > 20000)
            return json({ error: 'Request too large' }, 413);
        const b = JSON.parse(raw);
        if (path === 'profile') {
            const name = required(b.name, 45), program = required(b.program, 80), course = required(b.course, 20).toUpperCase();
            if (!/^[A-Z]{2,6} \d{2,4}[A-Z]?$/.test(course))
                throw Error('Use a course code such as CS 343');
            if (!['friendship', 'dating', 'both'].includes(b.intent) || !['Quiet focus', 'Talk it through'].includes(b.style))
                throw Error('Invalid preferences');
            if (!Array.isArray(b.slots) || b.slots.length > 20)
                throw Error('Choose up to 20 times');
            const slots = [...new Set(b.slots.map((s) => { const d = new Date(s); if (!Number.isFinite(+d) || +d < Date.now() || +d > Date.now() + 60 * 86400000)
                    throw Error('Times must be in the next 60 days'); if (d.getUTCMinutes() % 30 || d.getUTCSeconds() || d.getUTCMilliseconds())
                    throw Error('Times must begin on the hour or half hour'); return d.toISOString(); }))];
            await q('INSERT INTO profiles(id,name,program,course,intent,style,goal,slots,visible,updated) VALUES(?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,program=excluded.program,course=excluded.course,intent=excluded.intent,style=excluded.style,goal=excluded.goal,slots=excluded.slots,visible=excluded.visible,updated=excluded.updated', uid, name, program, course, b.intent, b.style, str(b.goal || '', 160), JSON.stringify(slots), b.visible ? 1 : 0, now()).run();
            return json({ ok: true });
        }
        if (path === 'book') {
            const p = await first('SELECT * FROM profiles WHERE id=?', uid), r = await first('SELECT * FROM profiles WHERE id=? AND visible=1', b.partner);
            if (!p || !r || uid === r.id)
                throw Error('Choose an available partner');
            if (await first('SELECT * FROM blocks WHERE (actor=? AND target=?) OR (actor=? AND target=?)', uid, r.id, r.id, uid))
                throw new AccessError();
            const slot = required(b.slot, 40);
            if (slot < now() || p.course !== r.course || !compatible(p.intent, r.intent) || !JSON.parse(p.slots).includes(slot) || !JSON.parse(r.slots).includes(slot))
                throw Error('That match or time is no longer available');
            const location = required(b.location, 80);
            if (!['DC Library', 'DP Library', 'SLC café', 'Online video call'].includes(location))
                throw Error('Choose a listed meeting location');
            const bid = id(), t = now();
            try {
                await db.batch([q('INSERT INTO bookings(id,sender,receiver,course,slot,location,goal,status,created,updated) VALUES(?,?,?,?,?,?,?,?,?,?)', bid, uid, r.id, p.course, slot, location, p.goal, 'pending', t, t), q('INSERT INTO reservations(user,slot,booking) VALUES(?,?,?)', uid, slot, bid), q('INSERT INTO reservations(user,slot,booking) VALUES(?,?,?)', r.id, slot, bid), q('INSERT INTO reservations(user,slot,booking) VALUES(?,?,?)', uid, new Date(+new Date(slot) + 1800000).toISOString(), bid), q('INSERT INTO reservations(user,slot,booking) VALUES(?,?,?)', r.id, new Date(+new Date(slot) + 1800000).toISOString(), bid)]);
            }
            catch {
                return json({ error: 'One of you has already reserved this time. Refresh matches.' }, 409);
            }
            return json({ ok: true, id: bid });
        }
        if (path === 'session') {
            const s = await first('SELECT * FROM bookings WHERE id=?', b.id);
            if (!s || ![s.sender, s.receiver].includes(uid))
                throw new AccessError();
            let next = b.action;
            if (next === 'confirmed' && (uid !== s.receiver || s.status !== 'pending'))
                throw new AccessError();
            if (next === 'cancelled' && !['pending', 'confirmed'].includes(s.status))
                throw Error('Session is already closed');
            if (next === 'completed' && (s.status !== 'confirmed' || s.slot > now()))
                throw Error('You can report attendance after the confirmed session starts');
            if (!['confirmed', 'cancelled', 'completed'].includes(next))
                throw Error('Invalid action');
            const stmts = [q('UPDATE bookings SET status=?,updated=? WHERE id=? AND status=?', next, now(), s.id, s.status)];
            if (next !== 'confirmed')
                stmts.push(q("DELETE FROM reservations WHERE booking=? AND EXISTS(SELECT 1 FROM bookings WHERE id=? AND status IN ('cancelled','completed'))", s.id, s.id));
            const updates = await db.batch(stmts);
            if (!updates[0].meta.changes)
                return json({ error: 'This session changed. Refresh and try again.' }, 409);
            return json({ ok: true });
        }
        if (path === 'block') {
            const target = required(b.target, 100);
            if (target === uid)
                throw Error('Cannot block yourself');
            const sessions = await all("SELECT id FROM bookings WHERE ((sender=? AND receiver=?) OR (sender=? AND receiver=?)) AND status IN ('pending','confirmed')", uid, target, target, uid);
            await db.batch([q('INSERT OR IGNORE INTO blocks(actor,target) VALUES(?,?)', uid, target), ...sessions.flatMap(s => [q("UPDATE bookings SET status='cancelled',updated=? WHERE id=?", now(), s.id), q('DELETE FROM reservations WHERE booking=?', s.id)])]);
            return json({ ok: true });
        }
        if (path === 'team/create') {
            const team = id(), t = now(), name = required(b.name, 65), memberName = required(b.memberName, 45);
            await db.batch([q('INSERT INTO teams(id,name,owner,code,created) VALUES(?,?,?,?,?)', team, name, uid, id(), t), q('INSERT INTO members(team,user,name,joined) VALUES(?,?,?,?)', team, uid, memberName, t), event(team, { name: memberName }, 'Created team', name)]);
            return json({ id: team });
        }
        if (path === 'team/join') {
            const t = await first('SELECT * FROM teams WHERE code=?', required(b.code, 100));
            if (!t)
                throw Error('Invite code not found');
            const name = required(b.memberName, 45);
            if (!await first('SELECT * FROM members WHERE team=? AND user=?', t.id, uid))
                await db.batch([q('INSERT INTO members(team,user,name,joined) VALUES(?,?,?,?)', t.id, uid, name, now()), event(t.id, { name }, 'Joined team', name)]);
            return json({ id: t.id });
        }
        if (path === 'task') {
            const m = await member(b.team);
            const title = required(b.title, 160), status = required(b.status, 20);
            if (!['Backlog', 'In progress', 'Done'].includes(status))
                throw Error('Invalid status');
            const owner = str(b.owner || '', 100);
            if (owner && !await first('SELECT * FROM members WHERE team=? AND user=?', b.team, owner))
                throw Error('Assign a team member');
            const due = str(b.due || '', 10);
            if (due && !/^\d{4}-\d{2}-\d{2}$/.test(due))
                throw Error('Invalid due date');
            const tid = b.id || id();
            if (b.id && !await first('SELECT * FROM tasks WHERE id=? AND team=?', b.id, b.team))
                throw new AccessError();
            const t = now();
            await db.batch([q('INSERT INTO tasks(id,team,title,owner,due,status,evidence,created,updated) VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET title=excluded.title,owner=excluded.owner,due=excluded.due,status=excluded.status,evidence=excluded.evidence,updated=excluded.updated', tid, b.team, title, owner, due, status, str(b.evidence || '', 1500), t, t), event(b.team, m, b.id ? 'Updated task' : 'Created task', title + ' [' + status + ']')]);
            return json({ ok: true });
        }
        if (path === 'meeting') {
            const m = await member(b.team);
            const held = new Date(b.held);
            if (!Number.isFinite(+held) || +held > Date.now() + 60000)
                throw Error('Log a meeting that has already happened');
            const attendees = Array.isArray(b.attendees) ? b.attendees : [];
            if (!attendees.length || attendees.length > 20)
                throw Error('Select attendees');
            for (const a of attendees)
                if (!await first('SELECT * FROM members WHERE team=? AND user=?', b.team, a))
                    throw Error('Attendees must be team members');
            const title = required(b.title, 160);
            await db.batch([q('INSERT INTO meetings(id,team,title,held,attendees,notes,author,created) VALUES(?,?,?,?,?,?,?,?)', id(), b.team, title, held.toISOString(), JSON.stringify(attendees), required(b.notes, 3000), uid, now()), event(b.team, m, 'Logged meeting', title)]);
            return json({ ok: true });
        }
        return json({ error: 'Not found' }, 404);
    }
    catch (e) {
        if (e instanceof AccessError)
            return json({ error: 'You do not have access to this action' }, 403);
        return json({ error: e.message?.includes('D1') ? 'Could not save. Refresh and try again.' : e.message || 'Invalid request' }, 400);
    }
}
class AccessError extends Error {
}
export const GET = handler;
export const POST = handler;
