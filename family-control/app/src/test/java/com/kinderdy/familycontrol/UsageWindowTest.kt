package com.kinderdy.familycontrol

import org.junit.Assert.*
import org.junit.Test

class UsageWindowTest {
    private fun at(ms: Long, signal: Signal, activity: String = "", selected: Boolean = false) =
        UsageSignal(ms, signal, activity, selected)

    @Test fun onlySelectedForegroundCounts() {
        val events = listOf(at(100, Signal.RESUMED, "A", true), at(200, Signal.RESUMED, "B"),
            at(250, Signal.PAUSED, "A"), at(300, Signal.RESUMED, "A", true), at(450, Signal.PAUSED, "A"))
        assertEquals(250L, measuredMillis(0, 500, events))
    }

    @Test fun lockAndScreenOffExcludeTime() {
        val events = listOf(at(100, Signal.RESUMED, "A", true), at(200, Signal.LOCKED),
            at(250, Signal.SCREEN_OFF), at(300, Signal.SCREEN_ON), at(400, Signal.UNLOCKED),
            at(450, Signal.RESUMED, "A", true))
        assertEquals(150L, measuredMillis(0, 500, events))
    }

    @Test fun discontinuityStopsReplay() {
        val events = listOf(at(100, Signal.RESUMED, "A", true), at(200, Signal.DISCONTINUITY),
            at(300, Signal.RESUMED, "A", true))
        assertEquals(100L, measuredMillis(0, 500, events))
    }

    @Test fun clockChangeRebootAndExpiredSessionsAreRejected() {
        assertTrue(sameClock(9_000, 10_000, 7, 7))
        assertFalse(sameClock(30_000, 10_000, 7, 7))
        assertFalse(sameClock(9_000, 10_000, 7, 8))
        assertFalse(sameClock(90_000_000, 90_000_000, 7, 7))
    }
}
