
import { createFrame, clearFrame, createFx, composite } from './pfx/core/index.js';
import * as hitSpark from './pfx/fx/impacts/hit-spark.js';
import * as critHit from './pfx/fx/impacts/crit-hit.js';
import * as poof from './pfx/fx/spawn/poof.js';
import * as healAoe from './pfx/fx/holy/heal-aoe.js';
import * as parry from './pfx/fx/impacts/parry.js';
import * as slash2 from './pfx/fx/melee/double-slash.js';
import * as thrust from './pfx/fx/melee/thrust.js';
import * as blunt from './pfx/fx/impacts/blunt-hit.js';
import * as shield from './pfx/fx/impacts/shield-block.js';
import * as spin from './pfx/fx/melee/spin-slash.js';
import * as blink from './pfx/fx/arcane/blink-out.js';

import * as fireball from './pfx/fx/fire/fireball.js';
import * as campfire from './pfx/fx/fire/campfire.js';
import * as disc from './pfx/fx/projectiles/energy-disc.js';
import * as orb from './pfx/fx/arcane/arcane-orb.js';
import * as dshield from './pfx/fx/holy/divine-shield.js';

const LOOPS = { fireball, campfire, disc, orb, dshield };
const MODS = { hit: hitSpark, death: poof, boss: critHit, heal: healAoe, parry, slash2, blink, thrust, blunt, shield, spin };
const MAX = 14;
export class FxLayer {
    constructor(w, h) {
        this.w = w; this.h = h; this.frame = createFrame(w, h); this.img = new ImageData(w, h);
        this.off = document.createElement('canvas'); this.off.width = w; this.off.height = h; this.octx = this.off.getContext('2d'); this.list = [];
    }
    add(ev) {
        if (this.list.length >= MAX) this.list.shift();
        this.list.push(createFx(MODS[ev.k], { x: ev.x, y: ev.y, flip: ev.flip, ...(ev.opt || {}), seed: (Math.random() * 1e6) | 0 }));
    }
    // 매 프레임 위치가 바뀌는 반복(loop) 이펙트: key별로 하나씩 유지하고, 이번 프레임에 안 부른 것은 제거한다
    follow(k, key, x, y, flip, opt) {
        this.keep = this.keep || new Map(); this.used = this.used || new Set();
        let e = this.keep.get(key);
        if (!e || e.k !== k) { e = { k, fx: createFx(LOOPS[k], { x, y, flip, ...(opt || {}), seed: (Math.random() * 1e6) | 0 }) }; this.keep.set(key, e); }
        e.fx.options.x = x; e.fx.options.y = y; e.fx.options.flip = !!flip; this.used.add(key);
    }
    clear() { this.list = []; if (this.keep) this.keep.clear(); }
    update(dt) {
        for (const f of this.list) f.update(dt / 1000); this.list = this.list.filter((f) => !f.done());
        if (this.keep) { for (const [key, e] of this.keep) { if (!this.used.has(key)) this.keep.delete(key); else e.fx.update(dt / 1000); } this.used.clear(); }
    }
    draw(ctx) {
        const lp = this.keep ? [...this.keep.values()].map((e) => e.fx) : [];
        if (!this.list.length && !lp.length) return;
        clearFrame(this.frame);
        for (const f of this.list.concat(lp)) f.draw(this.frame, 'back');
        for (const f of this.list.concat(lp)) f.draw(this.frame, 'front');
        composite(this.frame, this.img.data, null);
        this.octx.putImageData(this.img, 0, 0);
        ctx.imageSmoothingEnabled = false; ctx.drawImage(this.off, 0, 0);
    }
}
