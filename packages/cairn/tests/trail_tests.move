#[test_only]
module cairn::trail_tests;

use cairn::trail::{Self, Trail};
use sui::test_scenario;

const LAMP: u8 = 1;
const ROPE: u8 = 2;
const FISH: u8 = 4;
const CACHE: u8 = 8;
const CALLED: u8 = 16;

const LODGE: u8 = 1;
const FROZEN: u8 = 2;
const FELL: u8 = 3;
const WOKE: u8 = 4;

fun fresh(ctx: &mut TxContext): Trail {
    trail::start(ctx)
}

fun play(trail: &mut Trail, steps: vector<u8>) {
    let mut i = 0;
    while (i < steps.length()) {
        trail::choose(trail, steps[i]);
        i = i + 1;
    }
}

#[test]
fun begin_gives_the_sender_a_trail() {
    let sender = @0xA;
    let mut scenario = test_scenario::begin(sender);
    {
        trail::begin(scenario.ctx());
    };
    scenario.next_tx(sender);
    let trail = scenario.take_from_sender<Trail>();
    assert!(trail.chapter() == 0);
    assert!(trail.warmth() == 5);
    assert!(trail.flags() == 0);
    assert!(trail.ending() == 0);
    scenario.return_to_sender(trail);
    scenario.end();
}

#[test]
fun start_is_the_shelf_with_five_warmth() {
    let mut ctx = tx_context::dummy();
    let trail = fresh(&mut ctx);
    assert!(trail.chapter() == 0);
    assert!(trail.warmth() == 5);
    assert!(trail.flags() == 0);
    assert!(trail.ending() == 0);
    trail::drop_for_testing(trail);
}

#[test]
fun the_lamp_is_seen_at_the_door() {
    let mut ctx = tx_context::dummy();
    let mut trail = fresh(&mut ctx);
    play(&mut trail, vector[0, 1, 1, 2, 0]);
    assert!(trail.chapter() == 4);
    assert!(trail.warmth() == 1);
    assert!(trail.flags() == LAMP);
    assert!(trail.ending() == LODGE);
    trail::drop_for_testing(trail);
}

#[test]
fun the_rope_wins_by_calling() {
    let mut ctx = tx_context::dummy();
    let mut trail = fresh(&mut ctx);
    play(&mut trail, vector[1, 0, 1, 0, 0]);
    assert!(trail.warmth() == 2);
    assert!(trail.flags() == ROPE + CALLED);
    assert!(trail.ending() == LODGE);
    trail::drop_for_testing(trail);
}

#[test]
fun the_rope_wins_by_climbing() {
    let mut ctx = tx_context::dummy();
    let mut trail = fresh(&mut ctx);
    play(&mut trail, vector[1, 0, 1, 1, 0]);
    assert!(trail.warmth() == 4);
    assert!(trail.flags() == ROPE + CACHE);
    assert!(trail.ending() == LODGE);
    trail::drop_for_testing(trail);
}

#[test]
fun the_fish_can_outwait_the_night() {
    let mut ctx = tx_context::dummy();
    let mut trail = fresh(&mut ctx);
    play(&mut trail, vector[2, 1, 0, 2, 1]);
    assert!(trail.warmth() == 1);
    assert!(trail.flags() == FISH);
    assert!(trail.ending() == LODGE);
    trail::drop_for_testing(trail);
}

#[test]
fun jumping_the_cut_ends_the_run() {
    let mut ctx = tx_context::dummy();
    let mut trail = fresh(&mut ctx);
    play(&mut trail, vector[1, 2]);
    assert!(trail.chapter() == 1);
    assert!(trail.warmth() == 4);
    assert!(trail.ending() == FELL);
    trail::drop_for_testing(trail);
}

#[test]
fun poking_the_cave_wakes_it() {
    let mut ctx = tx_context::dummy();
    let mut trail = fresh(&mut ctx);
    play(&mut trail, vector[1, 0, 2]);
    assert!(trail.chapter() == 2);
    assert!(trail.ending() == WOKE);
    trail::drop_for_testing(trail);
}

#[test]
fun rope_and_a_quiet_walk_freeze_at_the_door() {
    let mut ctx = tx_context::dummy();
    let mut trail = fresh(&mut ctx);
    play(&mut trail, vector[1, 0, 1, 2, 1]);
    assert!(trail.chapter() == 4);
    assert!(trail.warmth() == 0);
    assert!(trail.ending() == FROZEN);
    trail::drop_for_testing(trail);
}

#[test]
fun a_knock_without_a_signal_stays_on_the_step() {
    let mut ctx = tx_context::dummy();
    let mut trail = fresh(&mut ctx);
    play(&mut trail, vector[1, 0, 1, 2, 0]);
    assert!(trail.chapter() == 4);
    assert!(trail.warmth() == 1);
    assert!(trail.ending() == 0);
    trail::drop_for_testing(trail);
}

#[test]
#[expected_failure(abort_code = 2, location = cairn::trail)]
fun the_rope_cross_needs_the_rope() {
    let mut ctx = tx_context::dummy();
    let mut trail = fresh(&mut ctx);
    play(&mut trail, vector[0, 0]);
    trail::drop_for_testing(trail);
}

#[test]
#[expected_failure(abort_code = 2, location = cairn::trail)]
fun the_fish_needs_the_fish() {
    let mut ctx = tx_context::dummy();
    let mut trail = fresh(&mut ctx);
    play(&mut trail, vector[1, 0, 0]);
    trail::drop_for_testing(trail);
}

#[test]
#[expected_failure(abort_code = 1, location = cairn::trail)]
fun a_fourth_thing_is_not_in_the_crate() {
    let mut ctx = tx_context::dummy();
    let mut trail = fresh(&mut ctx);
    play(&mut trail, vector[3]);
    trail::drop_for_testing(trail);
}

#[test]
#[expected_failure(abort_code = 0, location = cairn::trail)]
fun a_finished_trail_rejects_another_step() {
    let mut ctx = tx_context::dummy();
    let mut trail = fresh(&mut ctx);
    play(&mut trail, vector[1, 2, 0]);
    trail::drop_for_testing(trail);
}
