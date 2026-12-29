module cairn::trail;

use sui::event;

const E_DONE: u64 = 0;
const E_BAD: u64 = 1;
const E_NEED: u64 = 2;

const FLAG_LAMP: u8 = 1;
const FLAG_ROPE: u8 = 2;
const FLAG_FISH: u8 = 4;
const FLAG_CACHE: u8 = 8;
const FLAG_CALLED: u8 = 16;

const END_NONE: u8 = 0;
const END_LODGE: u8 = 1;
const END_FROZEN: u8 = 2;
const END_FELL: u8 = 3;
const END_WOKE: u8 = 4;

public struct Trail has key, store {
    id: UID,
    chapter: u8,
    warmth: u8,
    flags: u8,
    ending: u8,
}

public struct Step has copy, drop {
    chapter: u8,
    choice: u8,
    warmth: u8,
    ending: u8,
}

public fun start(ctx: &mut TxContext): Trail {
    Trail {
        id: object::new(ctx),
        chapter: 0,
        warmth: 5,
        flags: 0,
        ending: END_NONE,
    }
}

#[allow(lint(self_transfer))]
public fun begin(ctx: &mut TxContext) {
    let trail = start(ctx);
    transfer::public_transfer(trail, ctx.sender());
}

public fun choose(trail: &mut Trail, choice: u8) {
    assert!(trail.ending == END_NONE, E_DONE);
    if (trail.chapter == 0) {
        shelf(trail, choice);
    } else if (trail.chapter == 1) {
        crevasse(trail, choice);
    } else if (trail.chapter == 2) {
        cave(trail, choice);
    } else if (trail.chapter == 3) {
        mast(trail, choice);
    } else if (trail.chapter == 4) {
        door(trail, choice);
    } else {
        abort E_BAD
    };
    event::emit(Step {
        chapter: trail.chapter,
        choice,
        warmth: trail.warmth,
        ending: trail.ending,
    });
}

fun shelf(trail: &mut Trail, choice: u8) {
    assert!(choice < 3, E_BAD);
    if (choice == 0) {
        trail.flags = FLAG_LAMP;
    } else if (choice == 1) {
        trail.flags = FLAG_ROPE;
    } else {
        trail.flags = FLAG_FISH;
    };
    trail.warmth = trail.warmth - 1;
    trail.chapter = 1;
}

fun crevasse(trail: &mut Trail, choice: u8) {
    if (choice == 0) {
        assert!(trail.flags & FLAG_ROPE == FLAG_ROPE, E_NEED);
        trail.chapter = 2;
    } else if (choice == 1) {
        if (!lose(trail, 1)) {
            trail.chapter = 2;
        }
    } else if (choice == 2) {
        trail.ending = END_FELL;
    } else {
        abort E_BAD
    }
}

fun cave(trail: &mut Trail, choice: u8) {
    if (choice == 0) {
        assert!(trail.flags & FLAG_FISH == FLAG_FISH, E_NEED);
        if (trail.warmth < 5) {
            trail.warmth = trail.warmth + 1;
        };
        trail.chapter = 3;
    } else if (choice == 1) {
        if (!lose(trail, 1)) {
            trail.chapter = 3;
        }
    } else if (choice == 2) {
        trail.ending = END_WOKE;
    } else {
        abort E_BAD
    }
}

fun mast(trail: &mut Trail, choice: u8) {
    if (choice == 0) {
        if (!lose(trail, 1)) {
            trail.flags = trail.flags | FLAG_CALLED;
            trail.chapter = 4;
        }
    } else if (choice == 1) {
        if (!lose(trail, 1)) {
            let sum = trail.warmth + 2;
            trail.warmth = if (sum > 5) 5 else sum;
            trail.flags = trail.flags | FLAG_CACHE;
            trail.chapter = 4;
        }
    } else if (choice == 2) {
        if (!lose(trail, 1)) {
            trail.chapter = 4;
        }
    } else {
        abort E_BAD
    }
}

fun door(trail: &mut Trail, choice: u8) {
    if (choice == 0) {
        if (seen(trail)) {
            trail.ending = END_LODGE;
        } else {
            lose(trail, 1);
        }
    } else if (choice == 1) {
        if (!lose(trail, 2)) {
            trail.ending = END_LODGE;
        }
    } else {
        abort E_BAD
    }
}

fun seen(trail: &Trail): bool {
    (trail.flags & FLAG_LAMP) == FLAG_LAMP
        || (trail.flags & FLAG_CALLED) == FLAG_CALLED
        || (trail.flags & FLAG_CACHE) == FLAG_CACHE
}

fun lose(trail: &mut Trail, cost: u8): bool {
    if (trail.warmth <= cost) {
        trail.warmth = 0;
        trail.ending = END_FROZEN;
        true
    } else {
        trail.warmth = trail.warmth - cost;
        false
    }
}

public fun chapter(trail: &Trail): u8 { trail.chapter }

public fun warmth(trail: &Trail): u8 { trail.warmth }

public fun flags(trail: &Trail): u8 { trail.flags }

public fun ending(trail: &Trail): u8 { trail.ending }

#[test_only]
public fun drop_for_testing(trail: Trail) {
    let Trail { id, chapter: _, warmth: _, flags: _, ending: _ } = trail;
    id.delete();
}
