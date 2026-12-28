// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) 2026 sammik
// Author: sammik using ChatGPT

function collectSymbol(e, symbols) {
    if (e.type === api.engraving.Element.SYMBOL &&
            (e.symbol === api.engraving.SymId.vocalSprechgesang || e.symbol === "vocalSprechgesang") &&
            !symbols.some(function(s) { return s.is(e); }))
        symbols.push(e);
}

function main() {
    var curScore = api.engraving.curScore;
    if (!curScore)
        return;
    var elements = curScore.selection.elements;
    var symbols = [];

    for (var i = 0; i < elements.length; ++i) {
        var e = elements[i];
        collectSymbol(e, symbols);

        var chord = e.type === api.engraving.Element.NOTE ? e.parent : e;
        if (chord.type === api.engraving.Element.CHORD) {
            for (var j = 0; j < chord.notes.length; ++j) {
                var children = chord.notes[j].elements;
                for (var k = 0; k < children.length; ++k)
                    collectSymbol(children[k], symbols);
            }
        }
    }

    if (!symbols.length)
        return;

    curScore.startCmd();
    try {
        for (var m = 0; m < symbols.length; ++m)
            api.engraving.removeElement(symbols[m]);
    } finally {
        curScore.endCmd();
    }
}
