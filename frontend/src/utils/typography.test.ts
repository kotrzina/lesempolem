import {czechNbsp} from './typography';

const NBSP = ' ';

describe('czechNbsp', () => {
    test('binds one-letter prepositions and conjunctions to the next word', () => {
        expect(czechNbsp('běháme v lese a k rybníku')).toBe(`běháme v${NBSP}lese a${NBSP}k${NBSP}rybníku`);
    });

    test('works at the start of the text and for capitals', () => {
        expect(czechNbsp('V cíli i u stolu')).toBe(`V${NBSP}cíli i${NBSP}u${NBSP}stolu`);
    });

    test('binds a number to its unit', () => {
        expect(czechNbsp('tratě 14, 42 a 84 kilometrů, 200 m od prezentace, 48 hodin'))
            .toBe(`tratě 14, 42 a${NBSP}84${NBSP}kilometrů, 200${NBSP}m od prezentace, 48${NBSP}hodin`);
    });

    test('leaves letters inside words alone', () => {
        expect(czechNbsp('kava ovoce')).toBe('kava ovoce');
    });
});
