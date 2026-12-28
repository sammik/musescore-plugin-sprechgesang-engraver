// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) 2026 sammik
// Author: sammik using ChatGPT

var symbolSize = 1.0;

function isSprechgesangSymbol(e) {
    return e.type === api.engraving.Element.SYMBOL &&
            (e.symbol === api.engraving.SymId.vocalSprechgesang || e.symbol === "vocalSprechgesang");
}

function getXOffset(stemUp, wholeOrLonger, note) {
    if (!wholeOrLonger)
        return stemUp ? 1.25 : 0.05;

    // Centre the symbol on the notehead of whole and longer notes.
    return note.bbox.x + note.bbox.width / 2;
}

// Standard five-line staff. All offsets are in sp.
function getYOffset(line, stemUp, duration) {
    if (duration >= 1 && line > -2 && line < 11) {
        // Cross centred 2 sp from a line note, 1.5 sp from a space note.
        if (stemUp)
            return line % 2 === 0 ? -1.36 : -0.86;
        return line % 2 === 0 ? 2.65 : 2.15;
    }

    var shortNote = duration < 0.25;
    if (stemUp) {
        if (shortNote)
            return line < 11 ? -0.86 : 4.64 - line * 0.5;

        if (line < 4)
            return -0.86;
        if (line < 12)
            return line % 2 === 0 ? -1.36 : -1.86;
        return 3.64 - line * 0.5;
    }

    if (shortNote)
        return line > -4 ? 2.15 : 0.65 - line * 0.5;

    if (line > 4)
        return 2.15;
    if (line > -4)
        return line % 2 === 0 ? 2.65 : 3.15;
    return 1.65 - line * 0.5;
}

function getStemUp(chord, wholeOrLonger) {
    // Use the actual stem geometry, including the direction of its beam.
    if (!wholeOrLonger) {
        if (!chord.stem)
            return null;
        var box = chord.stem.bbox;
        return box.y + box.height / 2 < 0;
    }

    if (chord.stemDirection === api.engraving.Direction.UP)
        return true;
    if (chord.stemDirection === api.engraving.Direction.DOWN)
        return false;

    // Virtual stem direction for whole and longer notes.
    var minLine = chord.notes[0].line;
    var maxLine = minLine;
    var balance = 0;
    for (var i = 0; i < chord.notes.length; ++i) {
        var line = chord.notes[i].line;
        minLine = Math.min(minLine, line);
        maxLine = Math.max(maxLine, line);
        balance += line > 4 ? 1 : line < 4 ? -1 : 0;
    }
    return 4 - minLine === maxLine - 4
            ? balance > 0 : maxLine - 4 > 4 - minLine;
}

function applyToChord(chord) {
    var duration = chord.duration.numerator / chord.duration.denominator;
    var stemUp = getStemUp(chord, duration >= 1);
    if (stemUp === null)
        return;

    var notes = chord.notes;
    var note = notes[0];
    for (var i = 1; i < notes.length; ++i) {
        if (stemUp ? notes[i].line < note.line : notes[i].line > note.line)
            note = notes[i];
    }

    var x = getXOffset(stemUp, duration >= 1, note);

    // Keep one symbol on the reference note; remove old duplicates.
    var symbol = null;
    for (var j = 0; j < notes.length; ++j) {
        for (var k = notes[j].elements.length - 1; k >= 0; --k) {
            var e = notes[j].elements[k];
            if (!isSprechgesangSymbol(e))
                continue;
            if (!symbol && notes[j].is(note))
                symbol = e;
            else
                notes[j].remove(e);
        }
    }

    if (!symbol) {
        symbol = api.engraving.newElement(api.engraving.Element.SYMBOL);
        symbol.symbol = api.engraving.SymId.vocalSprechgesang;
        note.add(symbol);
    }
    symbol.offsetX = x;
    symbol.offsetY = getYOffset(note.line, stemUp, duration);

    // The offsets were calibrated for Leland. This property is experimental
    // for SYMBOL elements; failure must not stop insertion or positioning.
    try {
        symbol.scoreFont = "Leland";
    } catch (error) {
        api.log.warn("Sprechgesang: cannot set symbol font: " + error);
    }
    symbol.symbolsSize = symbolSize;
}

function main() {
    var curScore = api.engraving.curScore;
    if (!curScore)
        return;
    var elements = curScore.selection.elements;
    var chords = [];
    var selectedSymbols = [];
    for (var i = 0; i < elements.length; ++i) {
        var e = elements[i];
        if (isSprechgesangSymbol(e)) {
            selectedSymbols.push(e);
            e = e.parent;
            if (!e || e.type !== api.engraving.Element.NOTE)
                continue;
        }
        var chord = e.type === api.engraving.Element.NOTE ? e.parent : e;
        if (chord.type === api.engraving.Element.CHORD &&
                !chords.some(function(c) { return c.is(chord); }))
            chords.push(chord);
    }

    if (!chords.length && !selectedSymbols.length)
        return;
    curScore.startCmd();
    try {
        // Resize directly selected symbols, even if not attached to a note.
        for (var j = 0; j < selectedSymbols.length; ++j)
            selectedSymbols[j].symbolsSize = symbolSize;
        for (var j = 0; j < chords.length; ++j)
            applyToChord(chords[j]);
    } finally {
        curScore.endCmd();
    }
}
