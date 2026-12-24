'use strict';

import { getVtimezoneComponent } from '@touch4it/ical-timezones';
import assert from 'assert';
import moment from 'moment';

import ICalCalendar, {
    type ICalCalendarJSONData,
    ICalCalendarMethod,
} from '../src/calendar.js';
import ICalEvent from '../src/event.js';

describe('ical-generator Calendar', function () {
    describe('constructor()', function () {
        it('shoud load json export', function () {
            const data: ICalCalendarJSONData = {
                color: null,
                description: 'Hi, I am the description.',
                events: [],
                method: ICalCalendarMethod.PUBLISH,
                name: 'Test Calendar',
                prodId: '//sebbo.net//ical-generator//EN',
                scale: null,
                source: 'http://example.com/my/original_source.ical',
                timezone: null,
                ttl: null,
                url: 'https://github.com/sebbo2002/ical-generator',
                x: [],
            };
            const cal = new ICalCalendar(data);
            assert.deepStrictEqual(cal.toJSON(), data);
        });
    });

    describe('prodId()', function () {
        it('getter should return value', function () {
            const cal = new ICalCalendar();
            cal.prodId('//loremipsum.de//ical-tests//EN');
            assert.strictEqual(cal.prodId(), '//loremipsum.de//ical-tests//EN');
        });

        it('setter should return this', function () {
            const cal = new ICalCalendar();
            assert.deepStrictEqual(
                cal,
                cal.prodId('//loremipsum.de//ical-tests//EN'),
            );
        });

        it('should throw error when not string/object', function () {
            const cal = new ICalCalendar();
            assert.throws(function () {
                // @ts-ignore
                cal.prodId(256);
            }, /`prodid`/);
        });

        it('should throw error when no company given', function () {
            const cal = new ICalCalendar();
            assert.throws(function () {
                // @ts-ignore
                cal.prodId({
                    product: 'ical-tests',
                });
            }, /`prodid\.company`/);
        });

        it('should throw error when no product given', function () {
            const cal = new ICalCalendar();
            assert.throws(function () {
                // @ts-ignore
                cal.prodId({
                    company: 'sebbo.net',
                });
            }, /`prodid\.product`/);
        });

        it('should change something #1', function () {
            const cal = new ICalCalendar().prodId({
                company: 'loremipsum.com',
                product: 'awesome-unit-tests',
            });

            assert.strictEqual(
                cal.prodId(),
                '//loremipsum.com//awesome-unit-tests//EN',
            );
        });

        it('should change something #2', function () {
            const cal = new ICalCalendar().prodId({
                company: 'loremipsum.com',
                language: 'DE',
                product: 'awesome-unit-tests',
            });

            assert.strictEqual(
                cal.prodId(),
                '//loremipsum.com//awesome-unit-tests//DE',
            );
        });
    });

    describe('method()', function () {
        it('setter should return this', function () {
            const c = new ICalCalendar();
            assert.deepStrictEqual(c, c.method(null), 'method(null)');
            assert.deepStrictEqual(
                c,
                c.method(ICalCalendarMethod.PUBLISH),
                'method(enum)',
            );
        });

        it('getter should return value', function () {
            const c = new ICalCalendar();
            assert.strictEqual(c.method(), null);
            c.method(null);
            assert.strictEqual(c.method(), null);
            c.method(ICalCalendarMethod.PUBLISH);
            assert.strictEqual(c.method(), 'PUBLISH');
            c.method(null);
            assert.strictEqual(c.method(), null);
        });

        it('should throw error when method not allowed', function () {
            const c = new ICalCalendar();
            assert.throws(function () {
                // @ts-ignore
                c.method('KICK ASS');
            }, /Input must be one of the following: ADD, CANCEL, COUNTER, DECLINECOUNTER, PUBLISH, REFRESH, REPLY, REQUEST/);
        });

        it('should change something', function () {
            const c = new ICalCalendar({ method: ICalCalendarMethod.PUBLISH });
            assert.strictEqual(c.method(), 'PUBLISH');

            c.method(ICalCalendarMethod.ADD);
            assert.strictEqual(c.method(), 'ADD');
        });
    });

    describe('name()', function () {
        it('setter should return this', function () {
            const cal = new ICalCalendar();
            assert.deepStrictEqual(cal, cal.name(null));
            assert.deepStrictEqual(cal, cal.name('Testevents'));
        });

        it('getter should return value', function () {
            const cal = new ICalCalendar();
            assert.strictEqual(cal.name(), null);
            cal.name('Testevents');
            assert.strictEqual(cal.name(), 'Testevents');
            cal.name(null);
            assert.strictEqual(cal.name(), null);
        });

        it('should change something', function () {
            const cal = new ICalCalendar().name('Testevents');
            cal.createEvent({
                start: new Date(),
                summary: 'Example Event',
            });
            assert.strictEqual(cal.name(), 'Testevents');
        });
    });

    describe('description()', function () {
        it('setter should return this', function () {
            const cal = new ICalCalendar();
            assert.deepStrictEqual(cal, cal.description(null));
            assert.deepStrictEqual(cal, cal.description('Testbeschreibung'));
        });

        it('getter should return value', function () {
            const cal = new ICalCalendar();
            assert.strictEqual(cal.description(), null);
            cal.description('Testbeschreibung');
            assert.strictEqual(cal.description(), 'Testbeschreibung');
            cal.description(null);
            assert.strictEqual(cal.description(), null);
        });

        it('should change something', function () {
            const cal = new ICalCalendar().description('Testbeschreibung');
            cal.createEvent({
                start: new Date(),
                summary: 'Example Event',
            });

            assert.ok(cal.description(), 'Testbeschreibung');
        });
    });

    describe('timezone()', function () {
        it('setter should return this', function () {
            const cal = new ICalCalendar();
            assert.deepStrictEqual(cal, cal.timezone('Europe/Berlin'));
            assert.deepStrictEqual(cal, cal.timezone(null));
            assert.deepStrictEqual(
                cal,
                cal.timezone({
                    generator: getVtimezoneComponent,
                    name: 'Europe/Berlin',
                }),
            );
        });

        it('getter should return value', function () {
            const cal = new ICalCalendar().timezone('Europe/Berlin');
            assert.strictEqual(cal.timezone(), 'Europe/Berlin');

            cal.timezone(null);
            assert.strictEqual(cal.timezone(), null);

            cal.timezone({ name: 'Europe/Berlin' });
            assert.strictEqual(cal.timezone(), 'Europe/Berlin');
        });

        it('setting UTC should reset timezone as UTC is the default', function () {
            const cal = new ICalCalendar().timezone('Europe/Berlin');
            assert.strictEqual(cal.timezone(), 'Europe/Berlin');

            cal.timezone('UTC');
            assert.strictEqual(cal.timezone(), null);
        });
    });

    describe('ttl()', function () {
        it('setter should return this', function () {
            const cal = new ICalCalendar();
            assert.deepStrictEqual(cal.ttl(60 * 60 * 24), cal);
            assert.deepStrictEqual(cal.ttl(moment.duration(2, 'days')), cal);
            assert.deepStrictEqual(cal.ttl(null), cal);
        });

        it('getter should return value', function () {
            const cal = new ICalCalendar();
            assert.strictEqual(cal.ttl(), null);
            cal.ttl(86400);
            assert.strictEqual(cal.ttl(), 86400);
        });

        it('should change something', function () {
            const cal = new ICalCalendar().ttl(86400);
            assert.strictEqual(cal.ttl(), 86400);
        });
    });

    describe('source()', function () {
        it('setter should return this', function () {
            const cal = new ICalCalendar();
            assert.deepStrictEqual(
                cal,
                cal.source('http://example.com/my/original_source.ical'),
            );
        });

        it('getter should return value', function () {
            const cal = new ICalCalendar();
            assert.strictEqual(cal.source(), null);

            cal.source('http://example.com/my/original_source.ical');
            assert.strictEqual(
                cal.source(),
                'http://example.com/my/original_source.ical',
            );

            cal.url(null);
            assert.strictEqual(cal.url(), null);
        });

        it('should throw if the URI contains a line break', function () {
            const cal = new ICalCalendar();

            assert.throws(function () {
                cal.source('https://example.com/\nX-EVIL:injected');
            }, /`source` must not contain a line break!/);
            assert.throws(function () {
                new ICalCalendar({
                    source: 'https://example.com/\r\nX-EVIL:injected',
                });
            }, /`source` must not contain a line break!/);
        });
    });

    describe('url()', function () {
        it('setter should return this', function () {
            const cal = new ICalCalendar();
            assert.deepStrictEqual(
                cal,
                cal.url('https://example.com/calendar.ical'),
            );
        });

        it('getter should return value', function () {
            const cal = new ICalCalendar();
            assert.strictEqual(cal.url(), null);
            cal.url('https://example.com/calendar.ical');
            assert.strictEqual(cal.url(), 'https://example.com/calendar.ical');
            cal.url(null);
            assert.strictEqual(cal.url(), null);
        });

        it('should change something', function () {
            const cal = new ICalCalendar().url(
                'https://example.com/calendar.ical',
            );
            cal.createEvent({
                end: new Date(new Date().getTime() + 3600000),
                start: new Date(),
                summary: 'Example Event',
            });
            assert.ok(cal.url(), 'https://example.com/calendar.ical');
        });

        it('should throw if the URI contains a line break', function () {
            const cal = new ICalCalendar();

            assert.throws(function () {
                cal.url('https://example.com/\r\nX-EVIL:injected');
            }, /`url` must not contain a line break!/);
            assert.throws(function () {
                new ICalCalendar({
                    url: 'https://example.com/\rX-EVIL:injected',
                });
            }, /`url` must not contain a line break!/);
        });
    });

    describe('scale()', function () {
        it('setter should return this', function () {
            const cal = new ICalCalendar();
            assert.deepStrictEqual(cal, cal.scale('gregorian'));
        });

        it('getter should return value', function () {
            const cal = new ICalCalendar();
            assert.strictEqual(cal.scale(), null);
            cal.scale('GREGORIAN');
            assert.strictEqual(cal.scale(), 'GREGORIAN');
            cal.scale(null);
            assert.strictEqual(cal.scale(), null);
        });

        it('should change something', function () {
            const cal = new ICalCalendar().scale('gregorian');
            cal.createEvent({
                end: new Date(new Date().getTime() + 3600000),
                start: new Date(),
                summary: 'Example Event',
            });
            assert.ok(cal.scale(), 'GREGORIAN');
        });
    });

    describe('color()', function () {
        it('setter should return this', function () {
            const cal = new ICalCalendar();
            assert.deepStrictEqual(cal, cal.color('#237fcb'));
        });

        it('getter should return value', function () {
            const cal = new ICalCalendar();
            assert.strictEqual(cal.color(), null);
            cal.color('#237fcb');
            assert.strictEqual(cal.color(), '#237FCB');
            cal.color(null);
            assert.strictEqual(cal.color(), null);
        });

        it('should throw error when the color is formatted incorrectly', function () {
            const cal = new ICalCalendar();
            assert.throws(() => {
                // @ts-ignore
                cal.color('#fff');
            });
        });
    });

    describe('createEvent()', function () {
        it('should return a ICalEvent instance', function () {
            const cal = new ICalCalendar();
            assert.ok(
                cal.createEvent({ start: new Date() }) instanceof ICalEvent,
            );
        });

        it('should pass data to instance', function () {
            const cal = new ICalCalendar();
            const event = cal.createEvent({
                start: new Date(),
                summary: 'Patch-Day',
            });

            assert.strictEqual(event.summary(), 'Patch-Day');
        });

        it('should not require optional parameters', function () {
            assert.doesNotThrow(function () {
                new ICalCalendar().createEvent({
                    start: new Date(),
                    summary: 'Patch-Day',
                });
            }, Error);
        });
    });

    describe('events()', function () {
        it('getter should return an array of events…', function () {
            const cal = new ICalCalendar();
            assert.strictEqual(cal.events().length, 0);

            const event = cal.createEvent({ start: new Date() });
            assert.strictEqual(cal.events().length, 1);
            assert.deepStrictEqual(cal.events()[0], event);
        });

        it('setter should add events and return this', function () {
            const cal = new ICalCalendar();
            assert.strictEqual(cal.length(), 0);

            const cal2 = cal.events([
                { start: new Date(), summary: 'Event A' },
                { start: new Date(), summary: 'Event B' },
            ]);

            assert.strictEqual(cal.length(), 2);
            assert.deepStrictEqual(cal2, cal);
        });
    });

    describe('clear()', function () {
        it('should do the job', function () {
            const cal = new ICalCalendar();
            cal.createEvent({ start: new Date() });
            assert.strictEqual(cal.events().length, 1);
            assert.deepStrictEqual(cal.clear(), cal);
            assert.strictEqual(cal.events().length, 0);
        });
    });

    describe('x()', function () {
        it('setter should return this', function () {
            const cal = new ICalCalendar();
            assert.deepStrictEqual(cal, cal.x('X-FOO', 'bar'));
        });

        it('setter should work with key and value strings', function () {
            const cal = new ICalCalendar();
            assert.deepStrictEqual(cal, cal.x('X-FOO', 'bar'));
            assert.deepEqual(cal.x(), [
                {
                    key: 'X-FOO',
                    value: 'bar',
                },
            ]);

            assert.deepStrictEqual(cal, cal.x('X-LOREM', 'ipsum'));
            assert.deepEqual(cal.x(), [
                { key: 'X-FOO', value: 'bar' },
                { key: 'X-LOREM', value: 'ipsum' },
            ]);

            assert.throws(() => {
                cal.x('LOREM', 'ipsum');
            });

            assert.throws(() => {
                // @ts-ignore
                cal.x('X-LOREM', 1337);
            });

            assert.throws(() => {
                // @ts-ignore
                cal.x(5, 'ipsum');
            });
        });

        it('setter should work with key and value array', function () {
            const cal = new ICalCalendar();
            assert.deepStrictEqual(
                cal,
                cal.x([{ key: 'X-FOO', value: 'bar' }]),
            );
            assert.deepEqual(cal.x(), [{ key: 'X-FOO', value: 'bar' }]);

            assert.deepStrictEqual(
                cal,
                cal.x([{ key: 'X-LOREM', value: 'ipsum' }]),
            );
            assert.deepEqual(cal.x(), [{ key: 'X-LOREM', value: 'ipsum' }]);

            assert.throws(() => {
                cal.x([{ key: 'LOREM', value: 'ipsum' }]);
            });

            assert.throws(() => {
                // @ts-ignore
                cal.x([{ key: 'X-LOREM', value: 1337 }]);
            });

            assert.throws(() => {
                // @ts-ignore
                cal.x([{ key: 5, value: 'ipsum' }]);
            });
        });

        it('setter should work with key and value object', function () {
            const cal = new ICalCalendar();
            assert.deepStrictEqual(cal, cal.x({ 'X-FOO': 'bar' }));
            assert.deepEqual(cal.x(), [{ key: 'X-FOO', value: 'bar' }]);

            assert.deepStrictEqual(cal, cal.x({ 'X-LOREM': 'ipsum' }));
            assert.deepEqual(cal.x(), [{ key: 'X-LOREM', value: 'ipsum' }]);

            assert.throws(() => {
                cal.x({ LOREM: 'ipsum' });
            });

            assert.throws(() => {
                // @ts-ignore
                cal.x({ 'X-LOREM': 1337 });
            });

            assert.throws(() => {
                cal.x({ 5: 'ipsum' });
            });
        });

        it('getter should return value', function () {
            const cal = new ICalCalendar();
            assert.deepEqual(cal.x(), []);
            cal.x('X-FOO', 'BAR');
            assert.deepEqual(cal.x(), [{ key: 'X-FOO', value: 'BAR' }]);
            cal.x({});
            assert.deepEqual(cal.x().length, 0);
        });

        it('should change something', function () {
            const cal = new ICalCalendar().x('X-FOO', 'BAR');
            cal.createEvent({
                end: new Date(new Date().getTime() + 3600000),
                start: new Date(),
                summary: 'Example Event',
            });
            assert.ok(cal.toString().includes('X-FOO'));
        });
    });

    describe('toJSON()', function () {
        it('should work', function () {
            const cal = new ICalCalendar();
            const prodId = cal.toJSON().prodId;
            assert.strictEqual(typeof prodId, 'string');
            assert.ok(prodId.length > 0);

            assert.strictEqual(cal.toJSON().events?.length, 0);
        });

        it('should work with params', function () {
            const cal = new ICalCalendar();
            cal.createEvent({
                end: new Date(new Date().getTime() + 1000 * 60 * 60),
                start: new Date(),
                summary: 'HTTP Calendar Event',
                x: [
                    { key: 'X-FOO', value: 'bar' },
                    { key: 'X-LOREM', value: 'ipsum' },
                ],
            });

            const prodId = cal.toJSON().prodId;
            assert.strictEqual(typeof prodId, 'string');
            assert.ok(prodId.length > 0);

            const events = cal.toJSON().events;
            assert.strictEqual(events?.length, 1);
            assert.deepEqual(events[0].x, [
                { key: 'X-FOO', value: 'bar' },
                { key: 'X-LOREM', value: 'ipsum' },
            ]);
        });

        it('should be compatible with constructor (type check)', function () {
            const a = new ICalCalendar();
            new ICalCalendar(a.toJSON());
        });
    });

    describe('length()', function () {
        it('should work', function () {
            const cal = new ICalCalendar();
            assert.strictEqual(cal.length(), 0);

            cal.createEvent({
                end: new Date(new Date().getTime() + 3600000),
                start: new Date(),
                summary: 'Example Event',
            });
            assert.strictEqual(cal.length(), 1);
        });
    });

    describe('toString()', function () {
        it('should include the URL', function () {
            const cal = new ICalCalendar();
            cal.url('https://sebbo.net/foo');
            assert.ok(cal.toString().indexOf('URL:https://sebbo.net/foo') > -1);
        });

        it('should include the method', function () {
            const cal = new ICalCalendar();
            cal.method(ICalCalendarMethod.REFRESH);
            assert.ok(cal.toString().indexOf('METHOD:REFRESH') > -1);
        });

        it('should include the name', function () {
            const cal = new ICalCalendar();
            cal.name('TEST');
            assert.ok(cal.toString().indexOf('NAME:TEST') > -1);
            assert.ok(cal.toString().indexOf('X-WR-CALNAME:TEST') > -1);
        });

        it('should include the description', function () {
            const cal = new ICalCalendar();
            cal.description('TEST');
            assert.ok(cal.toString().indexOf('X-WR-CALDESC:TEST') > -1);
        });

        it('should escape the name and description', function () {
            const cal = new ICalCalendar();
            cal.name('Team; Room 1\nBerlin');
            cal.description('First line\nSecond, line');
            const str = cal.toString();
            assert.ok(str.includes('\r\nNAME:Team\\; Room 1\\nBerlin\r\n'));
            assert.ok(
                str.includes('\r\nX-WR-CALNAME:Team\\; Room 1\\nBerlin\r\n'),
            );
            assert.ok(
                str.includes(
                    '\r\nX-WR-CALDESC:First line\\nSecond\\, line\r\n',
                ),
            );
        });

        it('should include the timezone', function () {
            const cal = new ICalCalendar();
            cal.timezone('TEST');
            assert.ok(cal.toString().indexOf('TIMEZONE-ID:TEST') > -1);
            assert.ok(cal.toString().indexOf('X-WR-TIMEZONE:TEST') > -1);
        });

        it('should include the source', function () {
            const cal = new ICalCalendar();
            cal.source('http://foo.bar.example.com/ical.cal');
            assert.ok(
                cal.toString().includes('http://foo.bar.example.com/ical.cal'),
            );
        });

        it('should include VTimezone objects if generator was supplied', function () {
            const cal = new ICalCalendar();
            cal.timezone({
                generator: getVtimezoneComponent,
                name: 'Europe/Berlin',
            });
            cal.createEvent({
                start: new Date(),
                timezone: 'Europe/London',
            });

            assert.ok(
                cal.toString().includes('BEGIN:VTIMEZONE\r\n'),
                'BEGIN:VTIMEZONE',
            );
            assert.ok(
                cal.toString().includes('TZID:Europe/Berlin\r\n'),
                'TZID:Europe/Berlin',
            );
            assert.ok(
                cal.toString().includes('TZID:Europe/London\r\n'),
                'TZID:Europe/London',
            );
        });
        it('should also work if VTimezone was not found', function () {
            const cal = new ICalCalendar();
            cal.timezone({ generator: getVtimezoneComponent, name: 'FOO' });
            assert.ok(!cal.toString().includes('TZID:Foo\r\n'));
        });
        it('should ignore global timezone ids', function () {
            const cal = new ICalCalendar();
            cal.timezone({
                generator: getVtimezoneComponent,
                name: '/Europe/Berlin',
            });
            assert.ok(!cal.toString().includes('TZID:/Europe/Berlin\r\n'));
        });

        it('should include the ttl', function () {
            const cal = new ICalCalendar();
            cal.ttl(moment.duration(3, 'days'));
            assert.ok(
                cal.toString().indexOf('REFRESH-INTERVAL;VALUE=DURATION:P3D') >
                    -1,
            );
            assert.ok(cal.toString().indexOf('X-PUBLISHED-TTL:P3D') > -1);
        });
    });
});
