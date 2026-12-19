package com.kinderdy.familycontrol

internal enum class Signal { RESUMED, PAUSED, SCREEN_ON, SCREEN_OFF, LOCKED, UNLOCKED, DISCONTINUITY }
internal data class UsageSignal(val at: Long, val signal: Signal, val activity: String = "", val selected: Boolean = false)

/** Count only intervals bounded by observable state changes in the query window. */
internal fun measuredMillis(start: Long, end: Long, events: List<UsageSignal>): Long {
    if (end <= start) return 0
    var cursor = start
    var screenOn = true  // The parent starts a window from an unlocked, interactive activity.
    var unlocked = true
    var activity = ""
    var selected = false
    var total = 0L
    for (event in events) {
        if (event.at < cursor || event.at > end) continue
        if (screenOn && unlocked && selected) total += event.at - cursor
        cursor = event.at
        when (event.signal) {
            Signal.RESUMED -> {
                activity = event.activity
                selected = event.selected
            }
            Signal.PAUSED -> if (event.activity == activity) selected = false
            Signal.SCREEN_ON -> screenOn = true
            Signal.SCREEN_OFF -> { screenOn = false; selected = false }
            Signal.LOCKED -> { unlocked = false; selected = false }
            Signal.UNLOCKED -> unlocked = true
            Signal.DISCONTINUITY -> return total
        }
    }
    if (screenOn && unlocked && selected) total += end - cursor
    return total
}

internal fun sameClock(wallElapsed: Long, monotonicElapsed: Long, startBoot: Int, boot: Int): Boolean =
    startBoot >= 0 && startBoot == boot && monotonicElapsed in 0..86_400_000 &&
        wallElapsed >= 0 && kotlin.math.abs(wallElapsed - monotonicElapsed) <= 5_000
