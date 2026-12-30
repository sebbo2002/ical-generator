'use strict';

import assert from 'assert';
import { DateTime } from 'luxon';
import moment from 'moment-timezone';
import { RRule } from 'rrule';
import { Temporal } from 'temporal-polyfill';

import ICalAlarm, { ICalAlarmType } from '../src/alarm.js';
import ICalAttendee from '../src/attendee.js';
import ICalCalendar from '../src/calendar.js';
import ICalCategory from '../src/category.js';
import ICalEvent, {
    ICalEventBusyStatus,
    ICalEventClass,
    type ICalEventData,
    ICalEventStatus,
    ICalEventTransparency,
} from '../src/event.js';
import { isRRule } from '../src/tools.js';
import {
    ICalEventRepeatingFreq,
    ICalEventTravelTimeSuggestion,
    ICalEventTravelTimeTransportation,
    ICalWeekday,
} from '../src/types.js';

describe('ical-generator Event', function () {
    describe('constructor()', function () {
        it('shoud set data from constructor', function () {
            const now = new Date().toJSON();
            const data: ICalEventData = {
                alarms: [],
                allDay: true,
                attachments: [
                    'https://files.sebbo.net/calendar/attachments/foo',
                ],
                attendees: [],
                busystatus: ICalEventBusyStatus.BUSY,
                categories: [],
                class: null,
                created: now,
                description: null,
                end: now,
                floating: false,
                id: 'FOO',
                lastModified: now,
                location: null,
                organizer: null,
                priority: 5,
                recurrenceId: now,
                repeating: null,
                sequence: 1,
                stamp: now,
                start: now,
                status: null,
                summary: 'Hello.',
                timezone: 'Europe/Berlin',
                transparency: ICalEventTransparency.TRANSPARENT,
                travelTime: null,
                url: 'https://github.com/sebbo2002/ical-generator',
                x: [],
            };
            const event = new ICalEvent(data, new ICalCalendar());
            assert.deepStrictEqual(event.toJSON(), data);
        });

        it("shouldn't work without calendar reference", function () {
            assert.throws(function () {
                // @ts-ignore
                new ICalEvent({ summary: 'Testevent' }, null);
            }, /`calendar`/);
        });
    });

    describe('id()', function () {
        it('setter should return this', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            assert.deepStrictEqual(event, event.id(1048));
        });

        it('getter should return value', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            ).id(512);
            assert.strictEqual(event.id(), '512');

            event.id('xyz');
            assert.strictEqual(event.id(), 'xyz');
        });
    });

    describe('uid()', function () {
        it('setter should return this', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            assert.deepStrictEqual(event, event.uid(1048));
        });

        it('getter should return value', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            ).uid(512);
            assert.strictEqual(event.uid(), '512');

            event.id('xyz');
            assert.strictEqual(event.uid(), 'xyz');
        });
    });

    describe('sequence()', function () {
        it('setter should return this', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            assert.deepStrictEqual(event, event.sequence(1));
        });

        it('getter should return value', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            ).sequence(1048);

            assert.strictEqual(event.sequence(), 1048);
        });

        it('setter should throw error when sequence is not valid', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            assert.throws(function () {
                // @ts-ignore
                event.sequence('hello');
            }, /`sequence`/);
        });

        it('setter should work with 0', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            ).sequence(12);
            assert.strictEqual(event.sequence(), 12);

            event.sequence(0);
            assert.strictEqual(event.sequence(), 0);
        });
    });

    describe('start()', function () {
        it('getter should return value', function () {
            const now = moment();
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            event.start(now);
            assert.strictEqual(event.start(), now);
        });

        it('setter should parse string if required', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            const date = moment().add(1, 'week').toJSON();
            assert.deepStrictEqual(event, event.start(date));
            assert.deepStrictEqual(event.start(), date);
        });

        it('setter should handle Dates if required', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            const date = moment().add(1, 'week').toDate();
            assert.deepStrictEqual(event, event.start(date));
            assert.deepStrictEqual(event.start(), date);
        });

        it('setter should throw error when start time is not a Date', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            assert.throws(
                function () {
                    // @ts-ignore
                    event.start(3);
                },
                /`start`/,
                'Number',
            );
            assert.throws(
                function () {
                    // @ts-ignore
                    event.start(null);
                },
                /`start`/,
                'null',
            );
            assert.throws(
                function () {
                    // @ts-ignore
                    event.start(NaN);
                },
                /`start`/,
                'NaN',
            );
            assert.throws(
                function () {
                    event.start(new Date('hallo'));
                },
                /`start`/,
                'Invalid Date',
            );
        });

        it('setter should flip start and end if necessary', function () {
            const start = moment().add(5, 'minutes');
            const end = moment();
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            )
                .end(end)
                .start(start);

            assert.deepStrictEqual(event.start(), end);
            assert.deepStrictEqual(event.end(), start);
        });

        it('setter should return this', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            assert.deepStrictEqual(event, event.start(moment()));
            assert.deepStrictEqual(event, event.start(new Date()));
        });
    });

    describe('end()', function () {
        it('getter should return value', function () {
            const now = moment();
            const event = new ICalEvent(
                { start: moment().subtract({ minute: 1 }) },
                new ICalCalendar(),
            );
            event.end(now);
            assert.deepStrictEqual(event.end(), now);
        });

        it('setter should parse string if required', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            const date = moment().add(1, 'week').toJSON();
            assert.deepStrictEqual(event, event.end(date));
            assert.deepStrictEqual(event.end(), date);
        });

        it('setter should handle Dates if required', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            const date = moment().add(1, 'week').toDate();
            assert.deepStrictEqual(event, event.end(date));
            assert.deepStrictEqual(event.end(), date);
        });

        it('setter should throw error when time is not a Date', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            assert.throws(
                function () {
                    // @ts-ignore
                    event.end(3);
                },
                /`end`/,
                'Number',
            );
            assert.throws(
                function () {
                    // @ts-ignore
                    event.end(NaN);
                },
                /`end`/,
                'NaN',
            );
            assert.throws(
                function () {
                    event.end(new Date('hallo'));
                },
                /`end`/,
                'Invalid Date',
            );
        });

        it('setter should flip start and end if necessary', function () {
            const start = moment().add(5, 'minutes');
            const end = moment();
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            )
                .start(start)
                .end(end);

            assert.deepStrictEqual(event.start(), end);
            assert.deepStrictEqual(event.end(), start);
        });

        it('setter should return this', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            assert.deepStrictEqual(event, event.end(moment()));
            assert.deepStrictEqual(event, event.end(new Date()));
        });
    });

    describe('recurrenceId()', function () {
        it('getter should return value', function () {
            const now = moment();
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            event.recurrenceId(now);
            assert.deepStrictEqual(event.recurrenceId(), now);
        });

        it('setter should parse string if required', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            const date = moment().add(1, 'week').toJSON();
            assert.deepStrictEqual(event, event.recurrenceId(date));
            assert.deepStrictEqual(event.recurrenceId(), date);
        });

        it('setter should handle Dates if required', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            const date = moment().add(1, 'week').toDate();
            assert.deepStrictEqual(event, event.recurrenceId(date));
            assert.deepStrictEqual(event.recurrenceId(), date);
        });

        it('setter should throw error when time is not a Date', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            assert.throws(
                function () {
                    // @ts-ignore
                    event.recurrenceId(3);
                },
                /`recurrenceId`/,
                'Number',
            );
            assert.throws(
                function () {
                    // @ts-ignore
                    event.recurrenceId(NaN);
                },
                /`recurrenceId`/,
                'NaN',
            );
            assert.throws(
                function () {
                    event.recurrenceId(new Date('hallo'));
                },
                /`recurrenceId`/,
                'Invalid Date',
            );
        });

        it('setter should return this', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            assert.deepStrictEqual(event, event.recurrenceId(moment()));
            assert.deepStrictEqual(event, event.recurrenceId(new Date()));
        });
    });

    describe('timezone()', function () {
        it('getter should return value', function () {
            const e = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            ).timezone('Europe/Berlin');

            assert.strictEqual(e.timezone(), 'Europe/Berlin');
        });

        it('getter should inherit from calendar', function () {
            const cal = new ICalCalendar();
            const e = new ICalEvent(
                {
                    start: moment(),
                    summary: 'Example Event',
                },
                cal,
            );

            assert.strictEqual(cal.timezone(), null);
            assert.strictEqual(e.timezone(), null);

            cal.timezone('Europe/London');
            assert.strictEqual(cal.timezone(), 'Europe/London');
            assert.strictEqual(e.timezone(), 'Europe/London');

            e.timezone('Europe/Berlin');
            assert.strictEqual(cal.timezone(), 'Europe/London');
            assert.strictEqual(e.timezone(), 'Europe/Berlin');

            cal.timezone(null);
            assert.strictEqual(cal.timezone(), null);
            assert.strictEqual(e.timezone(), 'Europe/Berlin');

            e.timezone(null);
            assert.strictEqual(cal.timezone(), null);
            assert.strictEqual(e.timezone(), null);
        });

        it('setter should return this', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            assert.deepStrictEqual(e, e.timezone('Europe/Berlin'));
        });

        it('should update timezone', function () {
            const e = new ICalEvent(
                {
                    end: new Date(new Date().getTime() + 3600000),
                    start: moment(),
                    summary: 'Example Event',
                },
                new ICalCalendar(),
            );

            e.timezone('Europe/London');
            assert.strictEqual(e.timezone(), 'Europe/London');
        });

        it('should disable floating when truthy', function () {
            const e = new ICalEvent(
                {
                    start: moment(),
                    summary: 'Example Event',
                },
                new ICalCalendar(),
            );

            e.floating(true);
            e.timezone('Europe/London');
            assert.strictEqual(e.floating(), false);
        });

        it('should not disable floating when falsy', function () {
            const e = new ICalEvent(
                {
                    start: moment(),
                    summary: 'Example Event',
                },
                new ICalCalendar(),
            );

            e.floating(true);
            e.timezone(null);
            assert.strictEqual(e.floating(), true);
        });

        it('setting UTC should reset timezone as UTC is the default', function () {
            const e = new ICalEvent(
                {
                    start: moment(),
                    summary: 'Example Event',
                    timezone: 'Europe/Berlin',
                },
                new ICalCalendar(),
            );
            assert.strictEqual(e.timezone(), 'Europe/Berlin');

            e.timezone('UTC');
            assert.strictEqual(e.timezone(), null);
        });
    });

    describe('stamp()', function () {
        it('getter should return value', function () {
            const now = moment().add(1, 'day');
            const e = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            ).stamp(now);
            assert.deepStrictEqual(e.stamp(), now);
        });

        it('setter should parse string if required', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            const date = moment().add(1, 'week').toJSON();
            assert.deepStrictEqual(event, event.stamp(date));
            assert.deepStrictEqual(event.stamp(), date);
        });

        it('setter should handle Dates if required', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            const date = moment().add(1, 'week').toDate();
            assert.deepStrictEqual(event, event.stamp(date));
            assert.deepStrictEqual(event.stamp(), date);
        });

        it('setter should throw error when time is not a Date', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            assert.throws(
                function () {
                    // @ts-ignore
                    event.stamp(3);
                },
                /`stamp`/,
                'Number',
            );
            assert.throws(
                function () {
                    // @ts-ignore
                    event.stamp(null);
                },
                /`stamp`/,
                'null',
            );
            assert.throws(
                function () {
                    // @ts-ignore
                    event.stamp(NaN);
                },
                /`stamp`/,
                'NaN',
            );
            assert.throws(
                function () {
                    event.stamp(new Date('hallo'));
                },
                /`stamp`/,
                'Invalid Date',
            );
        });

        it('setter should return this', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            assert.deepStrictEqual(e, e.stamp(new Date()));
        });
    });

    describe('timestamp()', function () {
        it('getter should return value', function () {
            const now = moment().add(1, 'day');
            const e = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            ).timestamp(now);
            assert.deepStrictEqual(e.timestamp(), now);
        });

        it('setter should parse string if required', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            const date = moment().add(1, 'week').toJSON();
            assert.deepStrictEqual(event, event.timestamp(date));
            assert.deepStrictEqual(event.stamp(), date);
        });

        it('setter should handle Dates if required', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            const date = moment().add(1, 'week').toDate();
            assert.deepStrictEqual(event, event.timestamp(date));
            assert.deepStrictEqual(event.stamp(), date);
        });

        it('setter should throw error when time is not a Date', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            assert.throws(
                function () {
                    // @ts-ignore
                    event.timestamp(3);
                },
                /`stamp`/,
                'Number',
            );
            assert.throws(
                function () {
                    // @ts-ignore
                    event.timestamp(null);
                },
                /`stamp`/,
                'null',
            );
            assert.throws(
                function () {
                    // @ts-ignore
                    event.timestamp(NaN);
                },
                /`stamp`/,
                'NaN',
            );
            assert.throws(
                function () {
                    event.timestamp(new Date('hallo'));
                },
                /`stamp`/,
                'Invalid Date',
            );
        });

        it('setter should return this', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            assert.deepStrictEqual(e, e.timestamp(new Date()));
        });
    });

    describe('allDay()', function () {
        it('getter should return value', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            e.allDay(true);
            assert.strictEqual(e.allDay(), true);
        });

        it('setter should return this', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            assert.deepStrictEqual(e, e.allDay(true));
        });

        it('should change something', function () {
            const event = new ICalEvent(
                {
                    start: moment(),
                    summary: 'Example Event',
                },
                new ICalCalendar(),
            );

            event.allDay(true);
            assert.strictEqual(event.allDay(), true);
        });
    });

    describe('floating()', function () {
        it('getter should return value', function () {
            const e = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            ).floating(true);
            assert.strictEqual(e.floating(), true);
        });

        it('setter should return this', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            assert.deepStrictEqual(e, e.floating(false));
            assert.deepStrictEqual(e, e.floating(true));
        });

        it('should update floating', function () {
            const event = new ICalEvent(
                {
                    start: moment(),
                    summary: 'Example Event',
                },
                new ICalCalendar(),
            );

            event.floating(true);
            assert.strictEqual(event.floating(), true);
        });

        it('should remove timezone when truthy', function () {
            const e = new ICalEvent(
                {
                    start: moment(),
                    summary: 'Example Event',
                },
                new ICalCalendar(),
            );

            e.timezone('Europe/London');
            e.floating(true);
            assert.strictEqual(e.timezone(), null);
        });

        it('should not remove timezone when falsy', function () {
            const e = new ICalEvent(
                {
                    start: moment(),
                    summary: 'Example Event',
                },
                new ICalCalendar(),
            );

            e.timezone('Europe/London');
            e.floating(false);
            assert.strictEqual(e.timezone(), 'Europe/London');
        });
    });

    describe('repeating()', function () {
        it('getter should return value', function () {
            const options = {
                count: 5,
                exclude: [moment()],
                freq: ICalEventRepeatingFreq.MONTHLY,
                interval: 2,
                until: moment(),
            };
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            assert.deepStrictEqual(e.repeating(), null);

            e.repeating(options);
            assert.deepStrictEqual(e.repeating(), options);

            e.repeating(null);
            assert.deepStrictEqual(e.repeating(), null);
        });

        it('setter should handle null', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            assert.deepStrictEqual(e, e.repeating(null));
            assert.deepStrictEqual(e.repeating(), null);
        });

        it('setter should return this', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            assert.deepStrictEqual(e, e.repeating(null), 'repeating(null)');
            assert.deepStrictEqual(
                e,
                e.repeating({
                    freq: ICalEventRepeatingFreq.MONTHLY,
                }),
                "repeating({freq: 'MONTHLY'})",
            );
        });

        it('setter should throw error when repeating without freq', function () {
            assert.throws(function () {
                new ICalEvent(
                    {
                        // @ts-ignore
                        repeating: {},
                        start: moment(),

                        summary: 'test',
                    },
                    new ICalCalendar(),
                );
            }, /Input must be one of the following: DAILY, HOURLY, MINUTELY, MONTHLY, SECONDLY, WEEKLY, YEARLY/);
        });

        it('setter should throw error when repeating when freq is not allowed', function () {
            assert.throws(function () {
                new ICalEvent(
                    {
                        repeating: {
                            // @ts-ignore
                            freq: 'hello',
                        },
                        start: moment(),
                        summary: 'test',
                    },
                    new ICalCalendar(),
                );
            }, /must be one of the following/);
        });

        it('setter should update freq', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());

            e.repeating({ freq: ICalEventRepeatingFreq.MONTHLY });

            const result = e.repeating();
            assert.ok(result);
            assert.ok(!isRRule(result));
            assert.ok(typeof result !== 'string');

            // @ts-ignore
            assert.strictEqual(result.freq, 'MONTHLY');
        });

        it('setter should throw error when repeating.count is not a number', function () {
            assert.throws(function () {
                new ICalEvent(
                    {
                        repeating: {
                            count: Infinity,
                            freq: ICalEventRepeatingFreq.DAILY,
                        },
                        start: moment(),
                        summary: 'test',
                    },
                    new ICalCalendar(),
                );
            }, /`repeating.count` must be a finite number!/);

            assert.throws(function () {
                new ICalEvent(
                    {
                        repeating: {
                            // @ts-ignore
                            count: 'abc',
                            freq: ICalEventRepeatingFreq.DAILY,
                        },
                        start: moment(),
                        summary: 'test',
                    },
                    new ICalCalendar(),
                );
            }, /`repeating\.count` must be a finite number!/);
        });

        it('setter should update count', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());

            e.repeating({ count: 5, freq: ICalEventRepeatingFreq.MONTHLY });

            const result = e.repeating();
            assert.ok(result);
            assert.ok(!isRRule(result));
            assert.ok(typeof result !== 'string');

            // @ts-ignore
            assert.strictEqual(result.count, 5);
        });

        it('should throw error when repeating.interval is not a number', function () {
            assert.throws(function () {
                new ICalEvent(
                    {
                        repeating: {
                            freq: ICalEventRepeatingFreq.DAILY,
                            interval: Infinity,
                        },
                        start: moment(),
                        summary: 'test',
                    },
                    new ICalCalendar(),
                );
            }, /`repeating.interval` must be a finite number!/);

            assert.throws(function () {
                new ICalEvent(
                    {
                        repeating: {
                            freq: ICalEventRepeatingFreq.DAILY,
                            // @ts-ignore
                            interval: 'abc',
                        },
                        start: moment(),
                        summary: 'test',
                    },
                    new ICalCalendar(),
                );
            }, /`repeating.interval` must be a finite number!/);
        });

        it('setter should update interval', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());

            e.repeating({ freq: ICalEventRepeatingFreq.MONTHLY, interval: 5 });

            const result = e.repeating();
            assert.ok(result);
            assert.ok(!isRRule(result));
            assert.ok(typeof result !== 'string');

            // @ts-ignore
            assert.strictEqual(result.interval, 5);
        });

        it('should throw error when repeating.until is not a date', function () {
            assert.throws(function () {
                new ICalEvent(
                    {
                        repeating: {
                            freq: ICalEventRepeatingFreq.DAILY,
                            // @ts-ignore
                            until: null,
                        },
                        start: moment(),
                        summary: 'test',
                    },
                    new ICalCalendar(),
                );
            }, /Error: `repeating\.until` has to be a valid date!/);
        });

        it('setter should parse repeating.until string if required', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            const date = moment().add(1, 'week').toJSON();
            event.repeating({
                freq: ICalEventRepeatingFreq.MONTHLY,
                until: date,
            });

            const result = event.repeating();
            assert.ok(result);
            assert.ok(!isRRule(result));
            assert.ok(typeof result !== 'string');

            // @ts-ignore
            assert.deepStrictEqual(result.until, date);
        });

        it('setter should handle repeating.until Dates if required', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            const date = moment().add(1, 'week').toDate();
            event.repeating({
                freq: ICalEventRepeatingFreq.MONTHLY,
                until: date,
            });

            const result = event.repeating();
            assert.ok(result);
            assert.ok(!isRRule(result));
            assert.ok(typeof result !== 'string');

            // @ts-ignore
            assert.deepStrictEqual(result.until, date);
        });

        it('setter should handle repeating.until moments', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            const date = moment().add(1, 'week');
            event.repeating({
                freq: ICalEventRepeatingFreq.MONTHLY,
                until: date,
            });

            const result = event.repeating();
            assert.ok(result);
            assert.ok(!isRRule(result));
            assert.ok(typeof result !== 'string');

            // @ts-ignore
            assert.deepStrictEqual(result.until, date);
        });

        it('setter should throw error when repeating.until is not a Date', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            assert.throws(
                function () {
                    event.repeating({
                        freq: ICalEventRepeatingFreq.MONTHLY,
                        // @ts-ignore
                        until: 3,
                    });
                },
                /`repeating.until`/,
                'Number',
            );
            assert.throws(
                function () {
                    event.repeating({
                        freq: ICalEventRepeatingFreq.MONTHLY,
                        // @ts-ignore
                        until: null,
                    });
                },
                /`repeating.until`/,
                'null',
            );
            assert.throws(
                function () {
                    event.repeating({
                        freq: ICalEventRepeatingFreq.MONTHLY,
                        // @ts-ignore
                        until: NaN,
                    });
                },
                /`repeating.until`/,
                'NaN',
            );
            assert.throws(
                function () {
                    event.repeating({
                        freq: ICalEventRepeatingFreq.MONTHLY,
                        until: new Date('foo'),
                    });
                },
                /`repeating.until`/,
                'Invalid Date',
            );
        });

        it('should throw error when repeating.byDay is not valid', function () {
            assert.throws(function () {
                new ICalEvent(
                    {
                        repeating: {
                            // @ts-ignore
                            byDay: 'FOO',
                            freq: ICalEventRepeatingFreq.DAILY,
                            interval: 2,
                        },
                        start: moment(),
                        summary: 'test',
                    },
                    new ICalCalendar(),
                );
            }, /Input must be one of the following: FR, MO, SA, SU, TH, TU, WE/);

            assert.throws(function () {
                new ICalEvent(
                    {
                        repeating: {
                            // @ts-ignore
                            byDay: ['SU', 'BAR', 'th'],
                            freq: ICalEventRepeatingFreq.DAILY,
                            interval: 2,
                        },
                        start: moment(),
                        summary: 'test',
                    },
                    new ICalCalendar(),
                );
            }, /Input must be one of the following: FR, MO, SA, SU, TH, TU, WE/);

            assert.throws(function () {
                new ICalEvent(
                    {
                        repeating: {
                            // @ts-ignore
                            byDay: ['SU', Infinity, 'th'],
                            freq: ICalEventRepeatingFreq.DAILY,
                            interval: 2,
                        },
                        start: moment(),
                        summary: 'test',
                    },
                    new ICalCalendar(),
                );
            }, /Input must be one of the following: FR, MO, SA, SU, TH, TU, WE/);
        });

        it('setter should update repeating.byDay', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());

            e.repeating({
                byDay: [ICalWeekday.SU, ICalWeekday.WE, ICalWeekday.TH],
                freq: ICalEventRepeatingFreq.MONTHLY,
            });

            const result = e.repeating();
            assert.ok(result);
            assert.ok(!isRRule(result));
            assert.ok(typeof result !== 'string');

            // @ts-ignore
            assert.deepStrictEqual(result.byDay, ['SU', 'WE', 'TH']);
        });

        it('should throw error when repeating.byMonth is not valid', function () {
            assert.throws(function () {
                new ICalEvent(
                    {
                        repeating: {
                            // @ts-ignore
                            byMonth: 'FOO',
                            freq: ICalEventRepeatingFreq.DAILY,
                            interval: 2,
                        },
                        start: moment(),
                        summary: 'test',
                    },
                    new ICalCalendar(),
                );
            }, /`repeating\.byMonth` contains invalid value `FOO`/);

            assert.throws(function () {
                new ICalEvent(
                    {
                        repeating: {
                            byMonth: [1, 14, 7],
                            freq: ICalEventRepeatingFreq.DAILY,
                            interval: 2,
                        },
                        start: moment(),
                        summary: 'test',
                    },
                    new ICalCalendar(),
                );
            }, /`repeating\.byMonth` contains invalid value `14`/);
        });

        it('setter should update repeating.byMonth', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());

            e.repeating({
                byMonth: [1, 12, 7],
                freq: ICalEventRepeatingFreq.MONTHLY,
            });

            const result = e.repeating();
            assert.ok(result);
            assert.ok(!isRRule(result));
            assert.ok(typeof result !== 'string');

            // @ts-ignore
            assert.deepStrictEqual(result.byMonth, [1, 12, 7]);
        });

        it('should throw error when repeating.byMonthDay is not valid', function () {
            assert.throws(function () {
                new ICalEvent(
                    {
                        end: moment(),
                        repeating: {
                            // @ts-ignore
                            byMonthDay: 'FOO',
                            freq: ICalEventRepeatingFreq.DAILY,
                            interval: 2,
                        },
                        start: moment(),
                        summary: 'test',
                    },
                    new ICalCalendar(),
                );
            }, /`repeating\.byMonthDay` contains invalid value `FOO`/);

            assert.throws(function () {
                new ICalEvent(
                    {
                        end: moment(),
                        repeating: {
                            byMonthDay: [1, 32, -15],
                            freq: ICalEventRepeatingFreq.DAILY,
                            interval: 2,
                        },
                        start: moment(),
                        summary: 'test',
                    },
                    new ICalCalendar(),
                );
            }, /`repeating\.byMonthDay` contains invalid value `32`/);

            assert.throws(function () {
                new ICalEvent(
                    {
                        end: moment(),
                        repeating: {
                            byMonthDay: [-1, -32, 15],
                            freq: ICalEventRepeatingFreq.DAILY,
                            interval: 2,
                        },
                        start: moment(),
                        summary: 'test',
                    },
                    new ICalCalendar(),
                );
            }, /`repeating\.byMonthDay` contains invalid value `-32`/);

            assert.throws(function () {
                new ICalEvent(
                    {
                        end: moment(),
                        repeating: {
                            byMonthDay: [1, 0, 15],
                            freq: ICalEventRepeatingFreq.DAILY,
                            interval: 2,
                        },
                        start: moment(),
                        summary: 'test',
                    },
                    new ICalCalendar(),
                );
            }, /`repeating\.byMonthDay` contains invalid value `0`/);
        });

        it('setter should update repeating.byMonthDay', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());

            e.repeating({
                byMonthDay: [1, 15],
                freq: ICalEventRepeatingFreq.MONTHLY,
            });

            const result = e.repeating();
            assert.ok(result);
            assert.ok(!isRRule(result));
            assert.ok(typeof result !== 'string');

            // @ts-ignore
            assert.deepStrictEqual(result.byMonthDay, [1, 15]);
        });

        it('should throw error when repeating.bySetPos is not valid', function () {
            assert.throws(function () {
                new ICalEvent(
                    {
                        end: moment(),
                        repeating: {
                            byDay: [ICalWeekday.SU],
                            bySetPos: [367],
                            freq: ICalEventRepeatingFreq.MONTHLY,
                            interval: 2,
                        },
                        start: moment(),
                        summary: 'test',
                    },
                    new ICalCalendar(),
                );
            }, /`repeating\.bySetPos` contains invalid value `367`/);

            assert.throws(function () {
                new ICalEvent(
                    {
                        end: moment(),
                        repeating: {
                            byDay: [ICalWeekday.SU],
                            bySetPos: [-367],
                            freq: ICalEventRepeatingFreq.MONTHLY,
                            interval: 2,
                        },
                        start: moment(),
                        summary: 'test',
                    },
                    new ICalCalendar(),
                );
            }, /`repeating\.bySetPos` contains invalid value `-367`/);

            assert.throws(function () {
                new ICalEvent(
                    {
                        end: moment(),
                        repeating: {
                            byDay: [ICalWeekday.SU],
                            bySetPos: [0],
                            freq: ICalEventRepeatingFreq.MONTHLY,
                            interval: 2,
                        },
                        start: moment(),
                        summary: 'test',
                    },
                    new ICalCalendar(),
                );
            }, /`repeating\.bySetPos` contains invalid value `0`/);

            assert.throws(function () {
                new ICalEvent(
                    {
                        end: moment(),
                        repeating: {
                            byDay: [ICalWeekday.SU],
                            // @ts-ignore
                            bySetPos: ['FOO'],
                            freq: ICalEventRepeatingFreq.MONTHLY,
                            interval: 2,
                        },
                        start: moment(),
                        summary: 'test',
                    },
                    new ICalCalendar(),
                );
            }, /`repeating\.bySetPos` contains invalid value `FOO`/);
        });

        it('should throw error when repeating.byDay is not present with repeating.bySetPos', function () {
            assert.throws(function () {
                new ICalEvent(
                    {
                        end: moment(),
                        repeating: {
                            bySetPos: 6,
                            freq: ICalEventRepeatingFreq.MONTHLY,
                            interval: 2,
                        },
                        start: moment(),
                        summary: 'test',
                    },
                    new ICalCalendar(),
                );
            }, /`repeating\.bySetPos` must be used along with `repeating\.byDay`/);
        });

        it('setter should update repeating.bySetPos', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());

            e.repeating({
                byDay: [ICalWeekday.SU],
                bySetPos: [2],
                freq: ICalEventRepeatingFreq.MONTHLY,
            });

            const result = e.repeating();
            assert.ok(result);
            assert.ok(!isRRule(result));
            assert.ok(typeof result !== 'string');

            // @ts-ignore
            assert.strictEqual(result.byDay?.length, 1);

            // @ts-ignore
            assert.strictEqual(result.bySetPos?.length, 1);
        });

        it('should throw error when repeating.exclude is not valid', function () {
            assert.throws(function () {
                new ICalEvent(
                    {
                        end: moment(),
                        repeating: {
                            byDay: [ICalWeekday.SU],
                            exclude: new Date('FOO'),
                            freq: ICalEventRepeatingFreq.DAILY,
                            interval: 2,
                        },
                        start: moment(),
                        summary: 'test',
                    },
                    new ICalCalendar(),
                );
            }, /has to be a valid date/);
        });

        it('should throw error when repeating.exclude is not valid (should throw on first err value', function () {
            assert.throws(function () {
                new ICalEvent(
                    {
                        end: moment(),
                        repeating: {
                            byDay: [ICalWeekday.SU],
                            exclude: [moment(), new Date('BAR'), 'FOO'],
                            freq: ICalEventRepeatingFreq.DAILY,
                            interval: 2,
                        },
                        start: moment(),
                        summary: 'test',
                    },
                    new ICalCalendar(),
                );
            }, /has to be a valid date/);
        });

        it('should throw error when repeating.exclude is not a valid type', function () {
            assert.throws(function () {
                new ICalEvent(
                    {
                        end: moment(),
                        repeating: {
                            byDay: [ICalWeekday.SU],
                            // @ts-ignore
                            exclude: 42,
                            freq: ICalEventRepeatingFreq.DAILY,
                            interval: 2,
                        },
                        start: moment(),
                        summary: 'test',
                    },
                    new ICalCalendar(),
                );
            }, /`repeating.exclude\[0\]` has to be a valid date!/);
        });

        it('setter should update repeating.exclude', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            const date = moment().add(1, 'week');

            e.repeating({
                exclude: [date.toJSON(), date.toDate(), date],
                freq: ICalEventRepeatingFreq.MONTHLY,
            });

            const result = e.repeating();
            assert.ok(result);
            assert.ok(!isRRule(result));
            assert.ok(typeof result !== 'string');

            // @ts-ignore
            assert.ok(Array.isArray(result.exclude));
            // @ts-ignore
            assert.strictEqual(result.exclude.length, 3);

            // @ts-ignore
            assert.deepStrictEqual(result.exclude[0], date.toJSON(), 'String');
            // @ts-ignore
            assert.deepStrictEqual(result.exclude[1], date.toDate(), 'Date');
            // @ts-ignore
            assert.deepStrictEqual(result.exclude[2], date, 'Moment');
        });

        it('should throw error when repeating.startOfWeek is not valid', function () {
            assert.throws(function () {
                new ICalEvent(
                    {
                        repeating: {
                            freq: ICalEventRepeatingFreq.DAILY,
                            interval: 2,
                            // @ts-ignore
                            startOfWeek: 'FOO',
                        },
                        start: moment(),
                        summary: 'test',
                    },
                    new ICalCalendar(),
                );
            }, /Input must be one of the following: FR, MO, SA, SU, TH, TU, WE/);
        });

        it('setter should update repeating.wkst', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());

            e.repeating({
                freq: ICalEventRepeatingFreq.MONTHLY,
                startOfWeek: ICalWeekday.SU,
            });

            const result = e.repeating();
            assert.ok(result);
            assert.ok(!isRRule(result));
            assert.ok(typeof result !== 'string');

            // @ts-ignore
            assert.deepStrictEqual(result.startOfWeek, 'SU');
        });

        it('should support RRules', function () {
            const start = new Date(Date.UTC(2012, 1, 1, 10, 30));
            const e = new ICalEvent({ start }, new ICalCalendar());
            const rule = new RRule({
                byweekday: [RRule.MO, RRule.FR],
                dtstart: start,
                freq: RRule.WEEKLY,
                interval: 5,
                until: new Date(Date.UTC(2012, 12, 31)),
            });

            e.repeating(rule);

            const result = e.repeating();
            assert.ok(isRRule(result));
            assert.deepStrictEqual(result, rule);
            assert.ok(
                e
                    .toString()
                    .includes(
                        'RRULE:BYDAY=MO,FR;FREQ=WEEKLY;INTERVAL=5;UNTIL=20130131T000000Z',
                    ),
            );
        });
        it('should support strings', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            const rule =
                'RRULE:FREQ=WEEKLY;INTERVAL=5;BYDAY=MO,FR;UNTIL=20130131T000000Z';
            e.repeating(rule);

            const result = e.repeating();
            assert.deepStrictEqual(result, rule);
            assert.ok(
                e
                    .toString()
                    .includes(
                        'RRULE:FREQ=WEEKLY;INTERVAL=5;BYDAY=MO,FR;UNTIL=20130131T000000Z',
                    ),
            );
        });
        it('should not render a second DTSTART for RRule objects with tzid', function () {
            const e = new ICalEvent(
                {
                    start: new Date('2026-01-10T08:00:00Z'),
                    timezone: 'Europe/Berlin',
                },
                new ICalCalendar(),
            );
            e.repeating(
                new RRule({
                    count: 3,
                    dtstart: new Date(Date.UTC(2026, 0, 10, 9, 0, 0)),
                    freq: RRule.DAILY,
                    tzid: 'Europe/Berlin',
                }),
            );

            const lines = e.toString().split('\r\n');
            assert.strictEqual(
                lines.filter((l) => l.startsWith('DTSTART')).length,
                1,
            );
            assert.ok(lines.includes('RRULE:COUNT=3;FREQ=DAILY'));
        });
        it('should not render a second DTSTART for strings with DTSTART parameters', function () {
            const e = new ICalEvent(
                {
                    start: new Date('2026-01-10T08:00:00Z'),
                    timezone: 'Europe/Berlin',
                },
                new ICalCalendar(),
            );
            e.repeating(
                'DTSTART;TZID=Europe/Berlin:20260110T090000\n' +
                    'RRULE:FREQ=WEEKLY;COUNT=2\n' +
                    'EXDATE;TZID=Europe/Berlin:20260117T090000',
            );

            const lines = e.toString().split('\r\n');
            assert.strictEqual(
                lines.filter((l) => l.startsWith('DTSTART')).length,
                1,
            );
            assert.ok(lines.includes('RRULE:FREQ=WEEKLY;COUNT=2'));
            assert.ok(
                lines.includes('EXDATE;TZID=Europe/Berlin:20260117T090000'),
            );
        });
        it('should add RRULE: prefix for single line string if not already there', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            const rule =
                'FREQ=WEEKLY;INTERVAL=5;BYDAY=MO,FR;UNTIL=20130131T000000Z';
            e.repeating(rule);

            const result = e.repeating();
            assert.deepStrictEqual(result, rule);
            assert.ok(
                e
                    .toString()
                    .includes(
                        'RRULE:FREQ=WEEKLY;INTERVAL=5;BYDAY=MO,FR;UNTIL=20130131T000000Z',
                    ),
            );
        });

        it('should render UNTIL as DATE for all-day events', function () {
            const e = new ICalEvent(
                {
                    allDay: true,
                    repeating: {
                        freq: ICalEventRepeatingFreq.WEEKLY,
                        until: new Date(Date.UTC(2025, 2, 24)),
                    },
                    start: new Date(Date.UTC(2025, 2, 10)),
                },
                new ICalCalendar(),
            );

            const actual = e.toString();
            const until = actual.match(/UNTIL=([^;\r\n]+)/);

            assert.ok(until, 'UNTIL is rendered');
            assert.strictEqual(until[1], '20250324');
            assert.ok(
                !actual.includes('UNTIL=20250324T'),
                'UNTIL must not be a DATE-TIME',
            );
            assert.ok(
                actual.includes('DTSTART;VALUE=DATE:20250310'),
                'DTSTART is a DATE',
            );
        });

        it('should render UNTIL as DATE for all-day events with string until', function () {
            const e = new ICalEvent(
                {
                    allDay: true,
                    repeating: {
                        freq: ICalEventRepeatingFreq.WEEKLY,
                        until: '2025-03-24T00:00:00Z',
                    },
                    start: new Date(Date.UTC(2025, 2, 10)),
                },
                new ICalCalendar(),
            );

            const until = e.toString().match(/UNTIL=([^;\r\n]+)/);

            assert.ok(until, 'UNTIL is rendered');
            assert.strictEqual(until[1], '20250324');
            assert.ok(!until[1].includes('T'), 'UNTIL must be a DATE');
        });

        it('should render UNTIL as DATE for all-day events with Temporal.PlainDate until', function () {
            const e = new ICalEvent(
                {
                    allDay: true,
                    repeating: {
                        freq: ICalEventRepeatingFreq.WEEKLY,
                        until: Temporal.PlainDate.from('2025-03-24'),
                    },
                    start: new Date(Date.UTC(2025, 2, 10)),
                },
                new ICalCalendar(),
            );

            const actual = e.toString();
            const until = actual.match(/UNTIL=([^;\r\n]+)/);

            assert.ok(until, 'UNTIL is rendered');
            assert.strictEqual(until[1], '20250324');
            assert.ok(
                !/^(UNTIL|DTSTART);[^\r\n]*TZID=/.test(actual),
                'DATE values must not carry a TZID',
            );
        });

        it('should render UNTIL in the same DATE frame as DTSTART for all-day events with calendar timezone', function () {
            const cal = new ICalCalendar({ timezone: 'America/New_York' });
            const e = new ICalEvent(
                {
                    allDay: true,
                    repeating: {
                        freq: ICalEventRepeatingFreq.WEEKLY,
                        until: new Date(2025, 2, 24),
                    },
                    start: new Date(2025, 2, 10),
                },
                cal,
            );

            const actual = e.toString();
            const dtstart = actual.match(/DTSTART;VALUE=DATE:(\d{8})/);
            const until = actual.match(/UNTIL=([^;\r\n]+)/);

            assert.ok(dtstart, 'DTSTART is rendered as DATE');
            assert.ok(until, 'UNTIL is rendered');
            assert.strictEqual(
                until[1],
                new Date(
                    Date.UTC(
                        Number(dtstart[1].substring(0, 4)),
                        Number(dtstart[1].substring(4, 6)) - 1,
                        Number(dtstart[1].substring(6, 8)) + 14,
                    ),
                )
                    .toISOString()
                    .substring(0, 10)
                    .replace(/-/g, ''),
            );
            assert.ok(!until[1].includes('T'), 'UNTIL must be a DATE');
            assert.ok(
                !/\r\nUNTIL;TZID=|UNTIL=[^;\r\n]*Z/.test(actual),
                'UNTIL must not carry a TZID or Z suffix',
            );
            assert.ok(
                actual.includes('RRULE:FREQ=WEEKLY;UNTIL=' + until[1] + '\r\n'),
                'UNTIL is part of the RRULE',
            );
        });

        it('should keep UNTIL as DATE-TIME for timed events', function () {
            const e = new ICalEvent(
                {
                    repeating: {
                        freq: ICalEventRepeatingFreq.WEEKLY,
                        until: new Date(Date.UTC(2025, 2, 24)),
                    },
                    start: new Date(Date.UTC(2025, 2, 10, 10)),
                },
                new ICalCalendar(),
            );

            const until = e.toString().match(/UNTIL=([^;\r\n]+)/);

            assert.ok(until, 'UNTIL is rendered');
            assert.strictEqual(until[1], '20250324T000000Z');
        });

        it('should render UNTIL in UTC if the event has a timezone and the calendar has one too', function () {
            const e = new ICalEvent(
                {
                    repeating: {
                        freq: ICalEventRepeatingFreq.DAILY,
                        until: moment.tz(
                            '2026-12-05T10:00:00',
                            'America/New_York',
                        ),
                    },
                    start: moment.tz('2026-12-01T10:00:00', 'America/New_York'),
                    timezone: 'America/New_York',
                },
                new ICalCalendar({ timezone: 'America/New_York' }),
            );

            const lines = e.toString().split('\r\n');
            assert.ok(
                lines.includes('DTSTART;TZID=America/New_York:20261201T100000'),
            );
            // RFC 5545 3.3.10: DTSTART has a TZID, so UNTIL must be in UTC
            assert.ok(
                lines.includes('RRULE:FREQ=DAILY;UNTIL=20261205T150000Z'),
            );
        });

        it('should render EXDATE in the same DATE frame as DTSTART for all-day events with event timezone', function () {
            // 2026-12-01 00:00 in Tokyo
            const date = moment.utc('2026-11-30T15:00:00Z');
            const e = new ICalEvent(
                {
                    allDay: true,
                    repeating: {
                        count: 3,
                        exclude: [date],
                        freq: ICalEventRepeatingFreq.DAILY,
                    },
                    start: date,
                    timezone: 'Asia/Tokyo',
                },
                new ICalCalendar(),
            );

            const lines = e.toString().split('\r\n');
            assert.ok(lines.includes('DTSTART;VALUE=DATE:20261201'));
            assert.ok(
                lines.includes('EXDATE;VALUE=DATE:20261201'),
                lines.join('\n'),
            );
        });
    });

    describe('summary()', function () {
        it('getter should return value', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            assert.strictEqual(e.summary(), '');

            e.summary('Testevent');
            assert.strictEqual(e.summary(), 'Testevent');
        });

        it('setter should return this', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            assert.deepStrictEqual(e, e.summary(''));
            assert.deepStrictEqual(e, e.summary('Testevent'));
        });

        it('should update summary', function () {
            const event = new ICalEvent(
                {
                    start: moment(),
                    summary: 'Example Event',
                },
                new ICalCalendar(),
            );

            event.summary('Example Event II');
            assert.strictEqual(event.summary(), 'Example Event II');

            event.summary('');
            assert.strictEqual(event.summary(), '');
        });
    });

    describe('location()', function () {
        it('getter should return value (string)', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            assert.strictEqual(e.location(), null);

            e.location('Test Location');
            assert.deepStrictEqual(e.location(), { title: 'Test Location' });

            e.location(null);
            assert.strictEqual(e.location(), null);
        });

        it('getter should return value (obj)', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            assert.strictEqual(e.location(), null);

            e.location({
                geo: { lat: 44.5, lon: -3.4 },
                title: 'Foo',
            });

            const location = e.location();
            assert.ok(location);
            assert.ok('title' in location);
            assert.deepStrictEqual(location?.title, 'Foo');
            assert.deepStrictEqual(location?.geo, { lat: 44.5, lon: -3.4 });

            e.location(null);
            assert.strictEqual(e.location(), null);
        });

        it('setter should return this', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            assert.deepStrictEqual(e, e.location(null));
            assert.deepStrictEqual(e, e.location('Test Location'));
        });

        it('should update location', function () {
            const event = new ICalEvent(
                {
                    start: moment(),
                    summary: 'Example Event',
                },
                new ICalCalendar(),
            );

            event.location('Europa-Park');

            const location = event.location();
            assert.ok(location);
            assert.ok('title' in location);
            assert.strictEqual(location?.title, 'Europa-Park');
        });

        it('should throw error when location is not valid', function () {
            const event = new ICalEvent(
                {
                    start: moment(),
                    summary: 'Example Event',
                },
                new ICalCalendar(),
            );

            assert.throws(
                () =>
                    event.location({
                        // @ts-ignore
                        geo: 3,
                    }),
                /`location` isn't formatted correctly/i,
            );

            assert.throws(
                // @ts-ignore
                () => event.location({}),
                /`location` isn't formatted correctly/i,
            );
        });

        it('should quote the structured location parameters', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            event.location({
                address: 'Hauptstr. 5, Berlin',
                geo: { lat: 52.5, lon: 13.4 },
                radius: 50,
                title: 'Standup: Room 3',
            });

            const string = event.toString().replace(/\r\n /g, '');
            assert.ok(string.includes(';X-ADDRESS="Hauptstr. 5, Berlin"'));
            assert.ok(string.includes(';X-TITLE="Standup: Room 3"'));
        });

        it('should write GEO when the longitude is 0', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            event.location({
                geo: { lat: 51.4769, lon: 0 },
                radius: 40,
                title: 'Royal Observatory',
            });

            const string = event.toString().replace(/\r\n /g, '');
            assert.ok(string.includes(':geo:51.4769,0\r\n'));
            assert.ok(string.includes('\r\nGEO:51.4769;0\r\n'));
        });

        it('should write GEO when the latitude is 0', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            event.location({
                geo: { lat: 0, lon: -78.4558 },
                title: 'Mitad del Mundo',
            });
            assert.ok(event.toString().includes('\r\nGEO:0;-78.4558\r\n'));

            event.location({ geo: { lat: 0, lon: 0 } });
            assert.ok(event.toString().includes('\r\nGEO:0;0\r\n'));
        });

        it('should not write GEO without geo coordinates', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            event.location('Europa-Park');
            assert.ok(!event.toString().includes('GEO:'));
        });

        it('should not write GEO for a coordinate that is not finite', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            const location = { geo: { lat: 1, lon: 2 }, title: 'Somewhere' };
            event.location(location);
            location.geo.lat = NaN;
            assert.ok(!event.toString().includes('GEO:'));

            location.geo.lat = 1;
            location.geo.lon = Infinity;
            assert.ok(!event.toString().includes('GEO:'));
        });
    });

    describe('description()', function () {
        it('getter should return value', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            assert.strictEqual(e.description(), null);

            e.description(
                "I don't need a description. I'm far to awesome for descriptions…",
            );
            assert.deepStrictEqual(e.description(), {
                plain: "I don't need a description. I'm far to awesome for descriptions…",
            });

            e.description({
                html: "I don't need a description.<br />I'm far to awesome for descriptions…",
                plain: "I don't need a description. I'm far to awesome for descriptions…",
            });
            assert.deepStrictEqual(e.description(), {
                html: "I don't need a description.<br />I'm far to awesome for descriptions…",
                plain: "I don't need a description. I'm far to awesome for descriptions…",
            });

            e.description(null);
            assert.strictEqual(e.description(), null);
        });

        it('setter should return this', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            assert.deepStrictEqual(e, e.description(null));
            assert.deepStrictEqual(
                e,
                e.description(
                    "I don't need a description. I'm far to awesome for descriptions…",
                ),
            );
        });

        it('should change something', function () {
            const event = new ICalEvent(
                {
                    start: moment(),
                    summary: 'Example Event',
                },
                new ICalCalendar(),
            );

            event.description('Well. But other people need descriptions… :/');
            assert.deepStrictEqual(event.description(), {
                plain: 'Well. But other people need descriptions… :/',
            });

            event.description({
                html: "<marquee>I'm the best HTML tag in this universe!</marquee>",
                plain: 'I am uncool text.',
            });
            assert.ok(
                event
                    .toString()
                    .includes(
                        "<marquee>I'm the best HTML tag in this universe!</marquee>",
                    ),
            );
        });
    });

    describe('organizer()', function () {
        it('getter should return value', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            assert.strictEqual(e.organizer(), null);

            e.organizer(null);
            assert.strictEqual(e.organizer(), null);

            e.organizer({
                email: 'mail@example.com',
                name: 'Sebastian Pekarek',
            });
            assert.strictEqual('Sebastian Pekarek', e.organizer()?.name);
            assert.strictEqual('mail@example.com', e.organizer()?.email);

            e.organizer({
                email: 'mail@example.com',
                mailto: 'mail2@example2.com',
                name: 'Sebastian Pekarek',
            });

            const result = e.organizer();
            assert.ok(result && 'mailto' in result);
            assert.strictEqual('Sebastian Pekarek', result?.name);
            assert.strictEqual('mail@example.com', result?.email);
            assert.strictEqual('mail2@example2.com', result?.mailto);
        });

        it('setter should return this', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            assert.deepStrictEqual(e, e.organizer(null));
            assert.deepStrictEqual(
                e,
                e.organizer('Sebastian Pekarek <mail@example.com>'),
            );
        });

        it('should work with objects', function () {
            const event = new ICalEvent(
                {
                    start: moment(),
                    summary: 'Example Event',
                },
                new ICalCalendar(),
            );

            event.organizer({
                email: 'mail@example.com',
                name: 'Sebastian Pekarek',
            });
            assert.deepStrictEqual(event.organizer(), {
                email: 'mail@example.com',
                mailto: undefined,
                name: 'Sebastian Pekarek',
                sentBy: undefined,
            });

            event.organizer({
                email: 'mail@example.com',
                mailto: 'mail2@example2.com',
                name: 'Sebastian Pekarek',
            });
            assert.deepStrictEqual(event.organizer(), {
                email: 'mail@example.com',
                mailto: 'mail2@example2.com',
                name: 'Sebastian Pekarek',
                sentBy: undefined,
            });
        });

        it('should support sent by when using object', function () {
            const event = new ICalEvent(
                {
                    start: moment(),
                    summary: 'Example Event',
                },
                new ICalCalendar(),
            );

            event.organizer({
                email: 'mail@example.com',
                name: 'Sebastian Pekarek',
                sentBy: 'bot@example.com',
            });
            assert.deepStrictEqual(event.organizer(), {
                email: 'mail@example.com',
                mailto: undefined,
                name: 'Sebastian Pekarek',
                sentBy: 'bot@example.com',
            });
        });

        it('should work with valid strings', function () {
            const event = new ICalEvent(
                {
                    start: moment(),
                    summary: 'Example Event',
                },
                new ICalCalendar(),
            );

            event.organizer('Sebastian Pekarek <mail@example.com>');
            assert.deepStrictEqual(event.organizer(), {
                email: 'mail@example.com',
                name: 'Sebastian Pekarek',
            });
        });

        it('should throw error when string misformated', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            assert.throws(function () {
                e.organizer('foo bar');
            }, /`organizer`/);
        });

        it('should throw error when object misses data', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            assert.throws(function () {
                // @ts-ignore
                e.organizer({ email: 'foo' });
            }, /`organizer\.name`/);
        });

        it('should throw error when unknown format', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            assert.throws(function () {
                // @ts-ignore
                e.organizer(Infinity);
            }, /`organizer`/);
            assert.throws(function () {
                // @ts-ignore
                e.organizer(NaN);
            }, /`organizer`/);
        });

        it('should not work without an email', function () {
            const event = new ICalEvent(
                {
                    start: moment(),
                    summary: 'Example Event',
                },
                new ICalCalendar(),
            );

            assert.throws(() => {
                // @ts-ignore
                event.organizer({ name: 'Sebastian Pekarek' });
            }, /`organizer.email` is empty!/);
        });

        it('should encode the organizer parameters (RFC 6868)', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            event.organizer({
                email: 'a:b@example.com',
                mailto: 'mail@example.com',
                name: 'John "Quotes" ^ Doe',
                sentBy: 'sent"by@example.com',
            });

            const string = event.toString();
            assert.ok(
                string.includes('ORGANIZER;CN="John ^\'Quotes^\' ^^ Doe"'),
            );
            assert.ok(
                string.includes(';SENT-BY="mailto:sent^\'by@example.com"'),
            );
            assert.ok(string.includes(';EMAIL="a:b@example.com"'));
        });

        it('should write the cal-address without TEXT escaping', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            event.organizer({
                email: 'organizer@example.com',
                mailto: 'office,team;a@example.com',
                name: 'Organizer',
            });

            assert.ok(
                event
                    .toString()
                    .includes(':mailto:office,team;a@example.com\r\n'),
            );
        });

        it('should throw if the email contains a line break', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );

            assert.throws(function () {
                event.organizer({
                    email: 'organizer@example.com\r\nX-EVIL:injected',
                    name: 'Organizer',
                });
            }, /`organizer.email` must not contain a line break!/);
        });
    });

    describe('createAttendee()', function () {
        it('if Attendee passed, it should add and return it', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            const attendee = new ICalAttendee(
                { email: 'mail@example.com' },
                event,
            );

            assert.strictEqual(
                event.createAttendee(attendee),
                attendee,
                'createAttendee returns attendee',
            );
            assert.deepStrictEqual(
                event.attendees()[0],
                attendee,
                'attendee pushed',
            );
        });

        it('should return a ICalAttendee instance', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );

            assert.ok(
                event.createAttendee({ email: 'mail@example.com' }) instanceof
                    ICalAttendee,
            );
            assert.strictEqual(event.attendees.length, 1, 'attendee pushed');
        });

        it('should accept string', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            const attendee = event.createAttendee('Zac <zac@example.com>');

            assert.strictEqual(attendee.name(), 'Zac');
            assert.strictEqual(attendee.email(), 'zac@example.com');
            assert.strictEqual(event.attendees().length, 1, 'attendee pushed');
        });

        it('should throw error when string misformated', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            assert.throws(function () {
                e.createAttendee('foo bar');
            }, /isn't formated correctly/);
        });

        it('should accept object', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            const attendee = event.createAttendee({
                email: 'zac@example.com',
                name: 'Zac',
            });

            assert.strictEqual(attendee.name(), 'Zac');
            assert.strictEqual(attendee.email(), 'zac@example.com');
            assert.strictEqual(event.attendees().length, 1, 'attendee pushed');
        });
    });

    describe('attendees()', function () {
        it('getter should return an array of attendees…', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            assert.strictEqual(event.attendees().length, 0);

            const attendee = event.createAttendee({
                email: 'mail@example.com',
            });
            assert.strictEqual(event.attendees().length, 1);
            assert.deepStrictEqual(event.attendees()[0], attendee);
        });

        it('setter should add attendees and return this', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            const foo = event.attendees([
                { email: 'a@example.com', name: 'Person A' },
                { email: 'b@example.com', name: 'Person B' },
            ]);

            assert.strictEqual(event.attendees().length, 2);
            assert.deepStrictEqual(foo, event);
        });
    });

    describe('createAlarm()', function () {
        it('should return a ICalAlarm instance', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );

            assert.ok(
                event.createAlarm({
                    trigger: 60 * 10,
                    type: ICalAlarmType.display,
                }) instanceof ICalAlarm,
            );
        });

        it('should pass data to instance', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            const alarm = event.createAlarm({
                trigger: 60 * 10,
                type: ICalAlarmType.audio,
            });

            assert.strictEqual(alarm.type(), 'audio');
        });
    });

    describe('alarms()', function () {
        it('getter should return an array of alarms…', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            assert.strictEqual(event.alarms().length, 0);

            const alarm = event.createAlarm({
                trigger: 600,
                type: ICalAlarmType.display,
            });
            assert.strictEqual(event.alarms().length, 1);
            assert.deepStrictEqual(event.alarms()[0], alarm);
        });

        it('setter should add alarms and return this', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            const foo = event.alarms([
                { trigger: 60, type: ICalAlarmType.audio },
                { trigger: 600, type: ICalAlarmType.display },
            ]);

            assert.strictEqual(event.alarms().length, 2);
            assert.deepStrictEqual(foo, event);
        });
    });

    describe('createCategory()', function () {
        it('should return a ICalCategory instance', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            assert.ok(
                event.createCategory({ name: 'Test' }) instanceof ICalCategory,
            );
        });

        it('should pass data to instance', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            const category = event.createCategory({ name: 'foo' });

            assert.strictEqual(category.name(), 'foo');
        });
    });

    describe('categories()', function () {
        it('getter should return an array of categories…', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            assert.strictEqual(event.categories().length, 0);

            const category = event.createCategory({ name: 'Test' });
            assert.strictEqual(event.categories().length, 1);
            assert.deepStrictEqual(event.categories()[0], category);
        });

        it('setter should add category and return this', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            const foo = event.categories([{ name: 'foo' }, { name: 'bar' }]);

            assert.strictEqual(event.categories().length, 2);
            assert.deepStrictEqual(foo, event);
        });
    });

    describe('status()', function () {
        it('getter should return value', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            assert.strictEqual(event.status(), null);

            event.status(ICalEventStatus.CONFIRMED);
            assert.strictEqual(event.status(), 'CONFIRMED');

            event.status(null);
            assert.strictEqual(event.status(), null);
        });

        it('setter should return this', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            assert.deepStrictEqual(e, e.status(null));
            assert.deepStrictEqual(e, e.status(ICalEventStatus.CONFIRMED));
        });

        it('setter should allow setting null', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            e.status(ICalEventStatus.CONFIRMED);
            e.status(null);
            assert.strictEqual(e.status(), null);
        });

        it('setter should allow setting valid value', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            e.status(ICalEventStatus.CONFIRMED);
            assert.strictEqual(e.status(), 'CONFIRMED');
            assert.strictEqual(e.status(), ICalEventStatus.CONFIRMED);
        });

        it('should throw error when method not allowed', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            assert.throws(function () {
                // @ts-ignore
                e.status('COOKING');
            }, /Input must be one of the following: CANCELLED, CONFIRMED, TENTATIVE/);
            assert.throws(function () {
                // @ts-ignore
                e.status(Infinity);
            }, /Input must be one of the following: CANCELLED, CONFIRMED, TENTATIVE/);
            assert.throws(function () {
                // @ts-ignore
                e.status(NaN);
            }, /Input must be one of the following: CANCELLED, CONFIRMED, TENTATIVE/);
            assert.throws(function () {
                // @ts-ignore
                e.status(-1);
            }, /Input must be one of the following: CANCELLED, CONFIRMED, TENTATIVE/);
        });
    });

    describe('busystatus()', function () {
        it('getter should return value', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            assert.strictEqual(event.busystatus(), null);

            event.busystatus(ICalEventBusyStatus.BUSY);
            assert.strictEqual(event.busystatus(), 'BUSY');

            event.busystatus(null);
            assert.strictEqual(event.busystatus(), null);
        });

        it('setter should return this', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            assert.deepStrictEqual(e, e.busystatus(null));
            assert.deepStrictEqual(e, e.busystatus(ICalEventBusyStatus.BUSY));
        });

        it('setter should allow setting null', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            e.busystatus(ICalEventBusyStatus.BUSY);
            e.busystatus(null);
            assert.strictEqual(e.busystatus(), null);
        });

        it('setter should allow setting valid value', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            e.busystatus(ICalEventBusyStatus.BUSY);
            assert.strictEqual(e.busystatus(), 'BUSY');
        });

        it('should throw error when method not allowed', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            assert.throws(function () {
                // @ts-ignore
                e.busystatus('COOKING');
            }, /Input must be one of the following: BUSY, FREE, OOF, TENTATIVE/);
            assert.throws(function () {
                // @ts-ignore
                e.busystatus(Infinity);
            }, /Input must be one of the following: BUSY, FREE, OOF, TENTATIVE/);
            assert.throws(function () {
                // @ts-ignore
                e.busystatus(NaN);
            }, /Input must be one of the following: BUSY, FREE, OOF, TENTATIVE/);
            assert.throws(function () {
                // @ts-ignore
                e.busystatus(-1);
            }, /Input must be one of the following: BUSY, FREE, OOF, TENTATIVE/);
        });
    });

    describe('priority()', function () {
        it('getter should return value', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            assert.strictEqual(e.priority(), null);

            e.priority(5);
            assert.strictEqual(e.priority(), 5);
        });

        it('setter should return this', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            assert.deepStrictEqual(e, e.priority(null));
            assert.deepStrictEqual(e, e.priority(5));
        });

        it('should update value', function () {
            const event = new ICalEvent(
                {
                    start: moment(),
                    summary: 'Example Event',
                },
                new ICalCalendar(),
            );

            event.priority(5);
            assert.strictEqual(event.priority(), 5);
            assert.ok(event.toString().includes('PRIORITY:5'));
        });
    });

    describe('url()', function () {
        it('getter should return value', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            assert.strictEqual(e.url(), null);

            e.url('http://sebbo.net/');
            assert.strictEqual(e.url(), 'http://sebbo.net/');
        });

        it('setter should return this', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            assert.deepStrictEqual(e, e.url(null));
            assert.deepStrictEqual(e, e.url('http://sebbo.net/'));
        });

        it('should update value', function () {
            const event = new ICalEvent(
                {
                    start: moment(),
                    summary: 'Example Event',
                },
                new ICalCalendar(),
            );

            event.url('http://github.com/sebbo2002/ical-generator');
            assert.strictEqual(
                event.url(),
                'http://github.com/sebbo2002/ical-generator',
            );
        });

        it('should write the URI without TEXT escaping (RFC 5545 3.3.13)', function () {
            const event = new ICalEvent(
                {
                    start: new Date(),
                    url: 'https://example.com/report?ids=1,2;v=3&q=a\\b',
                },
                new ICalCalendar(),
            );

            assert.ok(
                event
                    .toString()
                    .split('\r\n')
                    .includes(
                        'URL;VALUE=URI:https://example.com/report?ids=1,2;v=3&q=a\\b',
                    ),
            );
        });

        it('should throw if the URI contains a line break', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );

            assert.throws(function () {
                event.url('https://example.com/\r\nX-EVIL:injected');
            }, /`url` must not contain a line break!/);
        });
    });

    describe('createAttachment()', function () {
        it('should return this', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            assert.deepStrictEqual(
                event.createAttachment(
                    'https://files.sebbo.net/calendar/attachments/foo',
                ),
                event,
            );
        });

        it('should write the URI without TEXT escaping (RFC 5545 3.3.13)', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            event.createAttachment('https://example.com/files/a,b;c\\d.pdf');

            assert.ok(
                event
                    .toString()
                    .split('\r\n')
                    .includes('ATTACH:https://example.com/files/a,b;c\\d.pdf'),
            );
        });

        it('should throw if the URI contains a line break', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );

            assert.throws(function () {
                event.createAttachment('https://example.com/\nX-EVIL:injected');
            }, /`attachment` must not contain a line break!/);
        });
    });

    describe('attachments()', function () {
        it('getter should return an array of strings…', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            assert.strictEqual(event.attachments().length, 0);

            event.createAttachment(
                'https://files.sebbo.net/calendar/attachments/foo',
            );
            assert.strictEqual(event.attachments().length, 1);
            assert.deepStrictEqual(typeof event.attachments()[0], 'string');
        });

        it('setter should add url and return this', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            const foo = event.attachments([
                'https://files.sebbo.net/calendar/attachments/foo',
                'https://files.sebbo.net/calendar/attachments/bar',
            ]);

            assert.strictEqual(event.attachments().length, 2);
            assert.deepStrictEqual(foo, event);
        });
    });

    describe('created()', function () {
        it('setter should return this', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            assert.deepStrictEqual(e, e.created(new Date()));
        });

        it('setter should work with moment', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            e.created(moment());
            assert.ok(moment.isMoment(e.created()));
        });

        it('setter should work with Date', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            e.created(new Date());
            assert.ok(e.created() instanceof Date);
        });

        it('setter should work with String', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            e.created(moment().toJSON());
            assert.strictEqual(typeof e.created(), 'string');
        });

        it('setter should work with Number', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            e.created(new Date());
            assert.ok(e.created() instanceof Date);
        });

        it('getter should return value', function () {
            const now = new Date();
            const e = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            ).created(now);

            assert.deepStrictEqual(e.created()?.valueOf(), now.getTime());
        });

        it('should throw error when created is not a Date', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            assert.throws(function () {
                e.created('hallo'); // this will produce a "Deprecation warning", sorry 😇
            }, /`created`/);
        });
    });

    describe('lastModified()', function () {
        it('setter should return this', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            assert.deepStrictEqual(e, e.lastModified(new Date()));
        });

        it('setter should work with moment', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            e.lastModified(moment());
            assert.ok(moment.isMoment(e.lastModified()));
        });

        it('setter should work with Date', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            e.lastModified(new Date());
            assert.ok(e.lastModified() instanceof Date);
        });

        it('setter should work with String', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            const date = moment().toJSON();
            e.lastModified(date);
            assert.strictEqual(e.lastModified(), date);
        });

        it('setter should work with Number', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            e.lastModified(new Date());
            assert.ok(e.lastModified() instanceof Date);
        });

        it('getter should return value', function () {
            const now = new Date();
            const e = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            ).lastModified(now);

            assert.deepStrictEqual(e.lastModified()?.valueOf(), now.getTime());
        });

        it('should throw error when lastModified is not a Date', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            assert.throws(function () {
                e.lastModified('hallo');
            }, /`lastModified`/);
        });
    });

    describe('class()', function () {
        it('getter should return value', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            assert.strictEqual(event.class(), null);

            event.class(ICalEventClass.PRIVATE);
            assert.strictEqual(event.class(), 'PRIVATE');

            event.class(null);
            assert.strictEqual(event.class(), null);
        });

        it('setter should return this', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            assert.deepStrictEqual(e, e.class(null));
            assert.deepStrictEqual(e, e.class(ICalEventClass.PRIVATE));
        });

        it('setter should allow setting null', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            e.class(ICalEventClass.PRIVATE);
            e.class(null);
            assert.strictEqual(e.class(), null);
        });

        it('setter should allow setting valid value', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            e.class(ICalEventClass.PRIVATE);
            assert.strictEqual(e.class(), 'PRIVATE');
            assert.strictEqual(e.class(), ICalEventClass.PRIVATE);
        });

        it('should throw error when method not allowed', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            assert.throws(function () {
                // @ts-ignore
                e.class('COOKING');
            }, /Input must be one of the following: CONFIDENTIAL, PRIVATE, PUBLIC/);
            assert.throws(function () {
                // @ts-ignore
                e.class(Infinity);
            }, /Input must be one of the following: CONFIDENTIAL, PRIVATE, PUBLIC/);
            assert.throws(function () {
                // @ts-ignore
                e.class(NaN);
            }, /Input must be one of the following: CONFIDENTIAL, PRIVATE, PUBLIC/);
            assert.throws(function () {
                // @ts-ignore
                e.class(-1);
            }, /Input must be one of the following: CONFIDENTIAL, PRIVATE, PUBLIC/);
        });
    });

    describe('x()', function () {
        it('is there', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            assert.deepStrictEqual(e, e.x('X-FOO', 'bar'));
        });
    });

    describe('toJSON()', function () {
        it('should maybe work', function () {
            const date = moment().add(1, 'month');
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            )
                .summary('foo')
                .start(date);

            assert.strictEqual(
                event.toJSON().summary,
                'foo',
                'summary is okay',
            );
            assert.deepStrictEqual(
                event.toJSON().start,
                date.toJSON(),
                'start is okay',
            );
            assert.strictEqual(
                typeof event.toJSON().start,
                'string',
                'start is string',
            );
        });

        it('should stringify RRule objects', function () {
            const date = new Date();
            const rule = new RRule({
                byweekday: [RRule.MO, RRule.FR],
                dtstart: date,
                freq: RRule.WEEKLY,
                interval: 5,
                until: new Date(Date.UTC(2012, 12, 31)),
            });

            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            )
                .summary('foo')
                .start(date)
                .repeating(rule);

            const json = event.toJSON();
            const before = event.toString();
            assert.ok(typeof json.repeating === 'string');

            const event2 = new ICalEvent(event.toJSON(), new ICalCalendar());
            const after = event2.toString();
            assert.strictEqual(after, before);
        });

        it('should be compatible with constructor (type check)', function () {
            const a = new ICalEvent({ start: new Date() }, new ICalCalendar());
            new ICalEvent(a.toJSON(), new ICalCalendar());
        });
    });

    describe('transparency()', function () {
        it('getter should return value', function () {
            const event = new ICalEvent(
                { start: new Date() },
                new ICalCalendar(),
            );
            assert.strictEqual(event.transparency(), null);

            event.transparency(ICalEventTransparency.OPAQUE);
            assert.strictEqual(event.transparency(), 'OPAQUE');

            event.transparency(null);
            assert.strictEqual(event.transparency(), null);
        });

        it('setter should return this', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            assert.deepStrictEqual(e, e.transparency(null));
            assert.deepStrictEqual(
                e,
                e.transparency(ICalEventTransparency.TRANSPARENT),
            );
        });

        it('setter should allow setting null', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            e.transparency(ICalEventTransparency.OPAQUE);
            e.transparency(null);
            assert.strictEqual(e.transparency(), null);
        });

        it('setter should allow setting valid value', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            e.transparency(ICalEventTransparency.OPAQUE);
            assert.strictEqual(e.transparency(), 'OPAQUE');
        });

        it('should throw error when method not allowed', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            assert.throws(function () {
                // @ts-ignore
                e.transparency('COOKING');
            }, /Input must be one of the following: OPAQUE, TRANSPARENT/);
            assert.throws(function () {
                // @ts-ignore
                e.transparency(Infinity);
            }, /Input must be one of the following: OPAQUE, TRANSPARENT/);
            assert.throws(function () {
                // @ts-ignore
                e.transparency(-1);
            }, /Input must be one of the following: OPAQUE, TRANSPARENT/);
        });
    });

    describe('travelTime()', function () {
        it('getter should return value', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            assert.strictEqual(e.travelTime(), null);

            // 30 minutes travel time
            e.travelTime(60 * 30);
            assert.deepStrictEqual(e.travelTime(), { seconds: 1800 });

            e.travelTime(null);
            assert.strictEqual(e.travelTime(), null);

            e.travelTime({ seconds: 60 * 30 });
            assert.deepStrictEqual(e.travelTime(), { seconds: 1800 });

            e.travelTime({
                seconds: 60 * 30,
                suggestionBehavior: ICalEventTravelTimeSuggestion.AUTOMATIC,
            });
            assert.deepStrictEqual(e.travelTime(), {
                seconds: 1800,
                suggestionBehavior: ICalEventTravelTimeSuggestion.AUTOMATIC,
            });

            e.travelTime({
                seconds: 60 * 30,
                startFrom: {
                    location: {
                        geo: {
                            lat: 50.0,
                            lon: 10.0,
                        },
                    },
                    transportation: ICalEventTravelTimeTransportation.CAR,
                },
                suggestionBehavior: ICalEventTravelTimeSuggestion.AUTOMATIC,
            });
            assert.deepStrictEqual(e.travelTime(), {
                seconds: 1800,
                startFrom: {
                    location: {
                        geo: {
                            lat: 50.0,
                            lon: 10.0,
                        },
                    },
                    transportation: ICalEventTravelTimeTransportation.CAR,
                },
                suggestionBehavior: ICalEventTravelTimeSuggestion.AUTOMATIC,
            });
        });

        it('setter should return this', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            assert.deepStrictEqual(e, e.travelTime(null));
            assert.deepStrictEqual(e, e.travelTime(60 * 30));
            assert.deepStrictEqual(e, e.travelTime({ seconds: 60 * 30 }));
            assert.deepStrictEqual(
                e,
                e.travelTime({
                    seconds: 60 * 30,
                    suggestionBehavior: ICalEventTravelTimeSuggestion.AUTOMATIC,
                }),
            );
            assert.deepStrictEqual(
                e,
                e.travelTime({
                    seconds: 60 * 30,
                    startFrom: {
                        location: {
                            geo: {
                                lat: 50.0,
                                lon: 10.0,
                            },
                        },
                        transportation: ICalEventTravelTimeTransportation.CAR,
                    },
                    suggestionBehavior: ICalEventTravelTimeSuggestion.AUTOMATIC,
                }),
            );
        });

        it('setter should allow setting null', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());
            e.travelTime(60 * 30);
            e.travelTime(null);
            assert.strictEqual(e.travelTime(), null);
            assert.ok(!e.toString().includes('X-APPLE-TRAVEL-DURATION'));
        });

        it('setter should allow setting valid value', function () {
            const e = new ICalEvent({ start: new Date() }, new ICalCalendar());

            e.travelTime(60 * 30);
            assert.deepStrictEqual(e.travelTime(), { seconds: 1800 });
            assert.ok(
                e
                    .toString()
                    .includes('X-APPLE-TRAVEL-DURATION;VALUE=DURATION:PT30M'),
            );

            e.travelTime({ seconds: 60 * 90 });
            assert.deepStrictEqual(e.travelTime(), { seconds: 5400 });
            assert.ok(
                e
                    .toString()
                    .includes('X-APPLE-TRAVEL-DURATION;VALUE=DURATION:PT1H30M'),
            );

            e.travelTime({
                seconds: 60 * 60,
                suggestionBehavior: ICalEventTravelTimeSuggestion.DISABLED,
            });
            assert.deepStrictEqual(e.travelTime(), {
                seconds: 3600,
                suggestionBehavior: 'DISABLED',
            });
            assert.ok(
                e
                    .toString()
                    .includes('X-APPLE-TRAVEL-DURATION;VALUE=DURATION:PT1H'),
            );
            // Shouldn't write X-APPLE-TRAVEL-ADVISORY-BEHAVIOR:DISABLED with no location present
            assert.ok(
                !e
                    .toString()
                    .includes('X-APPLE-TRAVEL-ADVISORY-BEHAVIOR:DISABLED'),
            );

            e.location({ geo: { lat: 40.0, lon: 5.0 } });
            e.travelTime({
                seconds: 60 * 120,
                suggestionBehavior: ICalEventTravelTimeSuggestion.DISABLED,
            });
            assert.deepStrictEqual(e.travelTime(), {
                seconds: 7200,
                suggestionBehavior: ICalEventTravelTimeSuggestion.DISABLED,
            });
            assert.ok(
                e
                    .toString()
                    .includes('X-APPLE-TRAVEL-DURATION;VALUE=DURATION:PT2H'),
            );
            // Shouldn't write X-APPLE-TRAVEL-ADVISORY-BEHAVIOR:DISABLED with no location present
            assert.ok(
                e
                    .toString()
                    .includes('X-APPLE-TRAVEL-ADVISORY-BEHAVIOR:DISABLED'),
            );

            e.travelTime({
                seconds: 60 * 300,
                startFrom: {
                    location: { geo: { lat: 45.0, lon: 20.0 } },
                    transportation: ICalEventTravelTimeTransportation.CAR,
                },
            });
            assert.deepStrictEqual(e.travelTime(), {
                seconds: 18000,
                startFrom: {
                    location: { geo: { lat: 45.0, lon: 20.0 } },
                    transportation: ICalEventTravelTimeTransportation.CAR,
                },
            });
            assert.ok(
                e
                    .toString()
                    .includes('X-APPLE-TRAVEL-DURATION;VALUE=DURATION:PT5H'),
            );
            // Shouldn't write X-APPLE-TRAVEL-START with no location present
            assert.ok(
                !e
                    .toString()
                    .includes('X-APPLE-TRAVEL-START;VALUE=URI;ROUTING=CAR'),
            );

            e.location({ geo: { lat: 40.0, lon: 5.0 } });
            e.travelTime({
                seconds: 60 * 240,
                startFrom: {
                    location: { geo: { lat: 45.0, lon: 20.0 } },
                    transportation: ICalEventTravelTimeTransportation.CAR,
                },
            });
            assert.deepStrictEqual(e.travelTime(), {
                seconds: 14400,
                startFrom: {
                    location: { geo: { lat: 45.0, lon: 20.0 } },
                    transportation: ICalEventTravelTimeTransportation.CAR,
                },
            });
            assert.ok(
                e
                    .toString()
                    .includes('X-APPLE-TRAVEL-DURATION;VALUE=DURATION:PT4H'),
            );
            // Shouldn't write X-APPLE-TRAVEL-ADVISORY-BEHAVIOR:DISABLED with no location present
            assert.ok(
                !e
                    .toString()
                    .includes(
                        'X-APPLE-TRAVEL-START;VALUE=URI;ROUTING=CAR:geo:45.000000,20.000000',
                    ),
            );
        });

        it('should write the start with its geo as value', function () {
            const e = new ICalEvent(
                { location: 'Office', start: new Date() },
                new ICalCalendar(),
            );
            e.travelTime({
                seconds: 60 * 15,
                startFrom: {
                    location: { geo: { lat: 0, lon: 10.5 }, title: 'Home' },
                    transportation: ICalEventTravelTimeTransportation.CAR,
                },
            });

            const lines = e.toString().split('\r\n');
            assert.ok(
                lines.includes(
                    'X-APPLE-TRAVEL-START;ROUTING=CAR;VALUE=URI;X-TITLE=Home:geo:0,10.5',
                ),
            );
        });

        it('should write the start with an empty value if it has no geo', function () {
            const e = new ICalEvent(
                { location: 'Office', start: new Date() },
                new ICalCalendar(),
            );
            e.travelTime({
                seconds: 60 * 15,
                startFrom: {
                    location: {
                        address: 'Turmstr. 39',
                        title: 'Home',
                    },
                    transportation: ICalEventTravelTimeTransportation.CAR,
                },
            });

            const lines = e.toString().split('\r\n');
            assert.ok(
                lines.includes(
                    'X-APPLE-TRAVEL-START;ROUTING=CAR;VALUE=URI;X-ADDRESS=Turmstr. 39;X-TITLE=Home:',
                ),
            );
        });

        it('should throw if zero or negative', function () {
            const e = new ICalEvent(
                {
                    start: moment(),
                    summary: 'Example Event',
                },
                new ICalCalendar(),
            );

            assert.throws(function () {
                e.travelTime(0);
            });

            assert.throws(function () {
                e.travelTime(-100);
            });

            assert.throws(function () {
                e.travelTime({ seconds: 0 });
            });

            assert.throws(function () {
                e.travelTime({ seconds: -100 });
            });
        });

        it('should not throw if positive', function () {
            const e = new ICalEvent(
                {
                    start: moment(),
                    summary: 'Example Event',
                },
                new ICalCalendar(),
            );

            assert.doesNotThrow(function () {
                e.travelTime(60 * 30);
            });

            assert.doesNotThrow(function () {
                e.travelTime({ seconds: 60 * 30 });
            });
        });
    });

    describe('toString()', function () {
        for (const testCase of [
            {
                calendarTimezone: 'America/New_York',
                end: '20260115T132400',
                eventTimezone: undefined,
                name: 'the calendar timezone',
                source: '2026-01-15T18:24:00+01:00[Europe/Berlin]',
                start: '20260115T122400',
            },
            {
                calendarTimezone: 'Europe/Berlin',
                end: '20260308T033000',
                eventTimezone: 'America/New_York',
                name: 'an event timezone across daylight saving',
                source: '2026-03-08T06:30:00+00:00[UTC]',
                start: '20260308T013000',
            },
            {
                calendarTimezone: 'Europe/Berlin',
                end: '20260704T093000',
                eventTimezone: 'America/Los_Angeles',
                name: 'an event timezone on the previous day',
                source: '2026-07-05T00:30:00+09:00[Asia/Tokyo]',
                start: '20260704T083000',
            },
        ]) {
            it(
                'should convert Temporal dates to ' + testCase.name,
                function () {
                    const start = Temporal.ZonedDateTime.from(testCase.source);
                    const calendar = new ICalCalendar({
                        timezone: testCase.calendarTimezone,
                    });
                    calendar.createEvent({
                        end: start.add({ hours: 1 }),
                        recurrenceId: start,
                        repeating: {
                            exclude: [start],
                            freq: ICalEventRepeatingFreq.DAILY,
                        },
                        start,
                        timezone: testCase.eventTimezone,
                    });
                    const lines = calendar.toString().split('\r\n');
                    const parameter = testCase.eventTimezone
                        ? ';TZID=' + testCase.eventTimezone
                        : '';
                    const timezone =
                        testCase.eventTimezone || testCase.calendarTimezone;

                    assert.ok(
                        lines.includes(
                            'DTSTART' + parameter + ':' + testCase.start,
                        ),
                    );
                    assert.ok(
                        lines.includes(
                            'DTEND' + parameter + ':' + testCase.end,
                        ),
                    );
                    assert.ok(
                        lines.includes(
                            'RECURRENCE-ID' + parameter + ':' + testCase.start,
                        ),
                    );
                    assert.ok(
                        lines.includes(
                            'EXDATE;TZID=' + timezone + ':' + testCase.start,
                        ),
                    );
                },
            );
        }

        it('should write DTSTAMP, CREATED and LAST-MODIFIED in UTC when a timezone is set', function () {
            const start = moment.tz('2026-01-15T10:00:00', 'America/New_York');
            const calendar = new ICalCalendar({ timezone: 'Europe/Berlin' });
            calendar.createEvent({
                created: new Date('2026-01-14T08:30:00Z'),
                lastModified: DateTime.fromISO('2026-01-14T09:30:00Z'),
                stamp: start,
                start,
                timezone: 'America/New_York',
            });

            const lines = calendar.toString().split('\r\n');
            assert.ok(lines.includes('DTSTAMP:20260115T150000Z'), 'DTSTAMP');
            assert.ok(lines.includes('CREATED:20260114T083000Z'), 'CREATED');
            assert.ok(
                lines.includes('LAST-MODIFIED:20260114T093000Z'),
                'LAST-MODIFIED',
            );
            assert.ok(
                lines.includes('DTSTART;TZID=America/New_York:20260115T100000'),
                'DTSTART',
            );
            assert.strictEqual(start.format(), '2026-01-15T10:00:00-05:00');
        });

        it('should render RECURRENCE-ID as DATE for all-day events', function () {
            const e = new ICalEvent(
                {
                    allDay: true,
                    recurrenceId: new Date(Date.UTC(2025, 2, 17)),
                    start: new Date(Date.UTC(2025, 2, 10)),
                },
                new ICalCalendar(),
            );

            const lines = e.toString().split('\r\n');
            const recurrenceLine = lines.find((line) =>
                line.startsWith('RECURRENCE-ID'),
            );

            assert.strictEqual(
                recurrenceLine,
                'RECURRENCE-ID;VALUE=DATE:20250317',
            );
            assert.ok(!recurrenceLine?.includes('TZID'), 'without TZID');
            assert.ok(
                lines.includes('DTSTART;VALUE=DATE:20250310'),
                'DTSTART is a DATE',
            );
        });

        it('should render RECURRENCE-ID as DATE for all-day events with event timezone', function () {
            const e = new ICalEvent(
                {
                    allDay: true,
                    recurrenceId: new Date(2025, 2, 17),
                    start: new Date(2025, 2, 10),
                    timezone: 'America/New_York',
                },
                new ICalCalendar(),
            );

            const lines = e.toString().split('\r\n');
            const recurrenceLine = lines.find((line) =>
                line.startsWith('RECURRENCE-ID'),
            );

            assert.strictEqual(
                recurrenceLine,
                'RECURRENCE-ID;VALUE=DATE:20250317',
            );
            assert.ok(!recurrenceLine?.includes('TZID'), 'without TZID');
            assert.ok(!/:\d{8}T/.test(recurrenceLine || ''), 'without time');
        });

        it('should make use of escaping', function () {
            const e = new ICalEvent(
                {
                    end: new Date(new Date().getTime() + 3600000),
                    start: new Date(),
                    summary: 'Hel\\\\lo\nW;orl,d',
                },
                new ICalCalendar(),
            );

            assert.ok(e.toString().indexOf('Hel\\\\\\\\lo\\nW\\;orl\\,d') > -1);
        });

        it('should render correct UIDs', function () {
            const cal = new ICalCalendar();
            const event = new ICalEvent(
                {
                    id: 42,
                    start: moment(),
                    summary: ':)',
                },
                cal,
            );

            assert.ok(event.toString().indexOf('UID:42\r') > -1);
        });

        it('should include wkst only if provided', function () {
            const cal = new ICalCalendar();
            let event = new ICalEvent(
                {
                    end: moment(),
                    repeating: {
                        freq: ICalEventRepeatingFreq.WEEKLY,
                    },
                    start: moment(),
                },
                cal,
            );
            assert.ok(!event.toString().includes('WKST'), 'without WKST');

            event = new ICalEvent(
                {
                    end: moment(),
                    repeating: {
                        freq: ICalEventRepeatingFreq.WEEKLY,
                        startOfWeek: ICalWeekday.SU,
                    },
                    start: moment(),
                },
                cal,
            );
            assert.ok(event.toString().includes('WKST'), 'with WKST');
        });

        it('should render allday events for luxon dates with timezone correct', function () {
            const cal = new ICalCalendar();
            const luxonStartDate = DateTime.fromISO(
                '2024-03-17T00:00:00.000+01:00',
                { setZone: true },
            );
            const luxonEndDate = DateTime.fromISO(
                '2024-03-18T00:00:00.000+01:00',
                { setZone: true },
            );
            const event = new ICalEvent(
                {
                    allDay: true,
                    end: luxonEndDate,
                    start: luxonStartDate,
                },
                cal,
            );

            const actual = event.toString();

            assert.match(
                actual,
                new RegExp('X-MICROSOFT-CDO-ALLDAYEVENT:TRUE\r\n'),
                'with Microsoft CDO alldayevent set',
            );

            assert.match(
                actual,
                new RegExp('X-MICROSOFT-MSNCALENDAR-ALLDAYEVENT:TRUE\r\n'),
                'with Microsoft MSNCalendar alldayevent flag set',
            );

            assert.match(
                actual,
                new RegExp(
                    `DTSTART;VALUE=DATE:${luxonStartDate.toFormat('yyyyLLdd')}\r\n`,
                ),
                'for DTSTART',
            );
            assert.match(
                actual,
                new RegExp(
                    `DTEND;VALUE=DATE:${luxonEndDate.toFormat('yyyyLLdd')}\r\n`,
                ),
                'for DTEND',
            );
        });
    });
});
