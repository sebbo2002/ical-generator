'use strict';

import {
    type ICalDateTimeValue,
    type ICalDayJsStub,
    type ICalLuxonDateTimeStub,
    type ICalMomentDurationStub,
    type ICalMomentStub,
    type ICalMomentTimezoneStub,
    type ICalOrganizer,
    type ICalRRuleStub,
    type ICalTemporalInstantStub,
    type ICalTemporalPlainDateStub,
    type ICalTemporalPlainDateTimeStub,
    type ICalTemporalZonedDateTimeStub,
    type ICalTZDateStub,
} from './types.ts';

export function addOrGetCustomAttributes(
    data: { x: [string, string][] },
    keyOrArray:
        | [string, string][]
        | Record<string, string>
        | { key: string; value: string }[],
): void;
export function addOrGetCustomAttributes(
    data: { x: [string, string][] },
    keyOrArray: string,
    value: string,
): void;
export function addOrGetCustomAttributes(data: {
    x: [string, string][];
}): { key: string; value: string }[];
export function addOrGetCustomAttributes(
    data: { x: [string, string][] },
    keyOrArray?:
        | [string, string][]
        | Record<string, string>
        | string
        | undefined
        | { key: string; value: string }[],
    value?: string | undefined,
): void | { key: string; value: string }[] {
    if (Array.isArray(keyOrArray)) {
        data.x = keyOrArray.map(
            (o: [string, string] | { key: string; value: string }) => {
                if (Array.isArray(o)) {
                    return o;
                }
                if (typeof o.key !== 'string' || typeof o.value !== 'string') {
                    throw new Error('Either key or value is not a string!');
                }
                if (o.key.substr(0, 2) !== 'X-') {
                    throw new Error('Key has to start with `X-`!');
                }

                return [o.key, o.value] as [string, string];
            },
        );
    } else if (typeof keyOrArray === 'object') {
        data.x = Object.entries(keyOrArray).map(([key, value]) => {
            if (typeof key !== 'string' || typeof value !== 'string') {
                throw new Error('Either key or value is not a string!');
            }
            if (key.substr(0, 2) !== 'X-') {
                throw new Error('Key has to start with `X-`!');
            }

            return [key, value];
        });
    } else if (typeof keyOrArray === 'string' && typeof value === 'string') {
        if (keyOrArray.substr(0, 2) !== 'X-') {
            throw new Error('Key has to start with `X-`!');
        }

        data.x.push([keyOrArray, value]);
    } else {
        return data.x.map((a) => ({
            key: a[0],
            value: a[1],
        }));
    }
}

/**
 * Checks if the given input is a valid date and
 * returns the internal representation (= moment object)
 */
export function checkDate(
    value: ICalDateTimeValue,
    attribute: string,
): ICalDateTimeValue {
    // Date & String
    if (
        (value instanceof Date && isNaN(value.getTime())) ||
        (typeof value === 'string' && isNaN(new Date(value).getTime()))
    ) {
        throw new Error(`\`${attribute}\` has to be a valid date!`);
    }
    if (value instanceof Date || typeof value === 'string') {
        return value;
    }

    // Temporal types - these are always valid if they exist
    // Check this first to avoid false positives with other date libraries
    if (
        typeof value === 'object' &&
        value !== null &&
        (isTemporalZonedDateTime(value) ||
            isTemporalPlainDateTime(value) ||
            isTemporalPlainDate(value) ||
            isTemporalInstant(value))
    ) {
        return value;
    }

    // Luxon
    if (isLuxonDate(value) && value.isValid === true) {
        return value;
    }

    // Moment / Moment Timezone
    if ((isMoment(value) || isDayjs(value)) && value.isValid()) {
        return value;
    }

    throw new Error(`\`${attribute}\` has to be a valid date!`);
}
/**
 * Checks if the given string `value` is a
 * valid one for the type `type`
 */
export function checkEnum(
    type: Record<string, string>,
    value: unknown,
): unknown {
    const allowedValues = Object.values(type);
    const valueStr = String(value).toUpperCase();

    if (!valueStr || !allowedValues.includes(valueStr)) {
        throw new Error(
            `Input must be one of the following: ${allowedValues.join(', ')}`,
        );
    }

    return valueStr;
}
/**
 * Check the given string or ICalOrganizer. Parses
 * the string for name and email address if possible.
 *
 * @param attribute Attribute name for error messages
 * @param value Value to parse name/email from
 */
export function checkNameAndMail(
    attribute: string,
    value: ICalOrganizer | string,
): ICalOrganizer {
    let result: ICalOrganizer | null = null;

    if (typeof value === 'string') {
        const match = value.match(/^(.+) ?<([^>]+)>$/);
        if (match) {
            result = {
                email: match[2].trim(),
                name: match[1].trim(),
            };
        } else if (value.includes('@')) {
            result = {
                email: value.trim(),
                name: value.trim(),
            };
        }
    } else if (typeof value === 'object') {
        result = {
            email: value.email,
            mailto: value.mailto,
            name: value.name,
            sentBy: value.sentBy,
        };
    }

    if (!result && typeof value === 'string') {
        throw new Error(
            '`' +
                attribute +
                "` isn't formated correctly. See https://sebbo2002.github.io/ical-generator/develop/" +
                'reference/interfaces/ICalOrganizer.html',
        );
    } else if (!result) {
        throw new Error(
            '`' +
                attribute +
                '` needs to be a valid formed string or an object. See https://sebbo2002.github.io/' +
                'ical-generator/develop/reference/interfaces/ICalOrganizer.html',
        );
    }

    if (!result.name) {
        throw new Error('`' + attribute + '.name` is empty!');
    }
    if (!result.email) {
        throw new Error('`' + attribute + '.email` is empty!');
    }

    checkUri(result.email, attribute + '.email');
    if (result.mailto) {
        checkUri(result.mailto, attribute + '.mailto');
    }

    return result;
}
/**
 * Checks that the given URI or cal-address contains no line break and
 * returns it. These values are written without escaping (RFC 5545,
 * section 3.3.13), so a line break would end the content line.
 */
export function checkUri(value: string, attribute: string): string {
    if (/[\r\n]/.test(value)) {
        throw new Error(`\`${attribute}\` must not contain a line break!`);
    }

    return value;
}
/**
 * Escapes special characters in the given string. `inQuotes` selects the
 * parameter value encoding (RFC 6868), otherwise the TEXT escaping of
 * RFC 5545 section 3.3.11 is applied.
 */
export function escape(str: string | unknown, inQuotes: boolean): string {
    if (inQuotes) {
        return escapeParameterValue(str);
    }

    return String(str)
        .replace(/[\\;,]/g, (match) => '\\' + match)
        .replace(/(?:\r\n|\r|\n)/g, '\\n');
}

/**
 * Encodes a property parameter value as defined by RFC 6868. The backslash
 * escaping used for TEXT values is not defined for parameter values, so the
 * caret encoding is the only way to keep a `"`, a `^` or a line break.
 */
export function escapeParameterValue(str: string | unknown): string {
    return (
        String(str)
            // must run first, otherwise the carets introduced below are encoded again
            .replace(/\^/g, '^^')
            .replace(/"/g, "^'")
            .replace(/(?:\r\n|\r|\n)/g, '^n')
    );
}

/**
 * Trim line length of given string
 */
const MAX_OCTETS = 74;

export function foldLines(input: string): string {
    return input
        .split('\r\n')
        .map(function (line) {
            // Fast path: a short, pure-ASCII line can never need folding.
            if (line.length <= MAX_OCTETS && isAscii(line)) {
                return line;
            }

            let result = '';
            let octets = 0;
            for (let i = 0; i < line.length; i++) {
                let ch = line.charAt(i);
                const charCode = line.charCodeAt(i);

                let charsize: number;
                if (charCode < 0x80) {
                    charsize = 1;
                } else if (charCode < 0x800) {
                    charsize = 2;
                } else if (charCode >= 0xd800 && charCode <= 0xdbff) {
                    // surrogate pair, see https://mathiasbynens.be/notes/javascript-encoding#surrogate-pairs
                    ch += line.charAt(++i);
                    charsize = 4;
                } else {
                    charsize = 3;
                }

                octets += charsize;
                if (octets > MAX_OCTETS) {
                    result += '\r\n ';
                    octets = charsize;
                }
                result += ch;
            }
            return result;
        })
        .join('\r\n');
}

/**
 * Converts a valid date/time object supported by this library to a string.
 */
export function formatDate(
    timezone: null | string,
    d: ICalDateTimeValue,
    dateonly?: boolean,
    floating?: boolean,
): string {
    if (timezone?.startsWith('/')) {
        timezone = timezone.substr(1);
    }

    if (typeof d === 'string' || d instanceof Date) {
        // TZDate is an extension of the native Date object.
        // @see https://github.com/date-fns/tz for more information.
        // All-day dates of a TZDate with its own time zone use that zone,
        // same as for moment-timezone and Luxon objects (see #592)
        const ownZone = dateonly && !timezone && isTZDate(d) && !!d.timeZone;
        const m = ownZone
            ? d
            : isTZDate(d)
              ? d.withTimeZone(timezone)
              : new Date(d);

        // (!dateonly && !floating) || !timezone => utc
        let s =
            m.getUTCFullYear().toString().padStart(4, '0') +
            String(m.getUTCMonth() + 1).padStart(2, '0') +
            m.getUTCDate().toString().padStart(2, '0');

        // (dateonly || floating) && timezone => tz
        if (timezone || ownZone) {
            s =
                m.getFullYear().toString().padStart(4, '0') +
                String(m.getMonth() + 1).padStart(2, '0') +
                m.getDate().toString().padStart(2, '0');
        }

        if (dateonly) {
            return s;
        }

        if (timezone) {
            s +=
                'T' +
                m.getHours().toString().padStart(2, '0') +
                m.getMinutes().toString().padStart(2, '0') +
                m.getSeconds().toString().padStart(2, '0');

            return s;
        }

        s +=
            'T' +
            m.getUTCHours().toString().padStart(2, '0') +
            m.getUTCMinutes().toString().padStart(2, '0') +
            m.getUTCSeconds().toString().padStart(2, '0') +
            (floating ? '' : 'Z');

        return s;
    } else if (isMoment(d)) {
        // @see https://momentjs.com/timezone/docs/#/using-timezones/parsing-in-zone/
        // All-day dates keep the object's own time zone, if it has one
        const zoned = timezone
            ? isMomentTZ(d) && !(dateonly && d.tz())
                ? d.clone().tz(timezone)
                : d
            : floating || (dateonly && isMomentTZ(d) && d.tz())
              ? d
              : d.clone().utc();

        // RFC 5545 only allows the digits 0-9, but format() uses those of the
        // locale. moment's locale() changes the object itself, so clone it first
        const m = zoned.clone().locale?.('en') ?? zoned;

        return (
            m.format('YYYYMMDD') +
            (!dateonly
                ? 'T' + m.format('HHmmss') + (floating || timezone ? '' : 'Z')
                : '')
        );
    } else if (isLuxonDate(d)) {
        const m = timezone
            ? d.setZone(timezone)
            : floating || (dateonly && d.zone.type !== 'system')
              ? d
              : d.setZone('utc');

        // RFC 5545 only allows the digits 0-9 and the Gregorian calendar
        const opts = { numberingSystem: 'latn', outputCalendar: 'gregory' };

        return (
            m.toFormat('yyyyLLdd', opts) +
            (!dateonly
                ? 'T' +
                  m.toFormat('HHmmss', opts) +
                  (floating || timezone ? '' : 'Z')
                : '')
        );
    } else if (isTemporalZonedDateTime(d)) {
        let t = d;

        // try to convert to the specified timezone
        if (timezone) {
            t = d.withTimeZone(timezone);
        }
        // all-day dates keep the object's own time zone (see #592)
        if (!timezone && !dateonly && d.timeZoneId !== 'UTC') {
            t = d.withTimeZone('UTC');
        }

        return formatDate(
            null,
            t.toPlainDateTime(),
            dateonly,

            // keep floating if specified or if a timezone is set
            // to remove the 'Z' UTC specifier from the output
            floating || !!timezone,
        );
    } else if (isTemporalPlainDateTime(d)) {
        // Temporal.PlainDateTime - floating time or convert to timezone
        if (dateonly) {
            return (
                d.year.toString().padStart(4, '0') +
                d.month.toString().padStart(2, '0') +
                d.day.toString().padStart(2, '0')
            );
        }

        if (timezone) {
            // Convert to ZonedDateTime in the specified timezone
            const zoned = d.toZonedDateTime(timezone);
            return formatDate(timezone, zoned, dateonly, floating);
        }

        // Floating time - no timezone, no Z
        return (
            d.year.toString().padStart(4, '0') +
            d.month.toString().padStart(2, '0') +
            d.day.toString().padStart(2, '0') +
            'T' +
            d.hour.toString().padStart(2, '0') +
            d.minute.toString().padStart(2, '0') +
            d.second.toString().padStart(2, '0') +
            (floating || timezone ? '' : 'Z')
        );
    } else if (isTemporalPlainDate(d)) {
        // Temporal.PlainDate - date only
        return (
            d.year.toString().padStart(4, '0') +
            d.month.toString().padStart(2, '0') +
            d.day.toString().padStart(2, '0') +
            (!dateonly ? 'T000000' + (floating || timezone ? '' : 'Z') : '')
        );
    } else if (isTemporalInstant(d)) {
        // Temporal.Instant - convert to ZonedDateTime first
        const targetTz = timezone || 'UTC';
        const zoned = d.toZonedDateTimeISO(targetTz);
        return formatDate(timezone, zoned, dateonly, floating);
    } else {
        // @see https://day.js.org/docs/en/plugin/utc

        let m = d;
        if (timezone) {
            m = typeof d.tz === 'function' ? d.tz(timezone) : d;
        } else if (floating) {
            // m = d;
        } else if (typeof d.utc === 'function') {
            m = d.utc();
        } else {
            throw new Error(
                'Unable to convert dayjs object to UTC value: UTC plugin is not available!',
            );
        }

        return (
            m.format('YYYYMMDD') +
            (!dateonly
                ? 'T' + m.format('HHmmss') + (floating || timezone ? '' : 'Z')
                : '')
        );
    }
}

/**
 * Converts a valid date/time object supported by this library to a string.
 * For information about this format, see RFC 5545, section 3.3.5
 * https://tools.ietf.org/html/rfc5545#section-3.3.5
 */
export function formatDateTZ(
    timezone: null | string,
    property: string,
    date: Date | ICalDateTimeValue | string,
    eventData?: { floating?: boolean | null; timezone?: null | string },
): string {
    let tzParam = '';
    let floating = eventData?.floating || false;

    if (eventData?.timezone) {
        tzParam = ';TZID=' + eventData.timezone;

        // This isn't a 'floating' event because it has a timezone;
        // but we use it to omit the 'Z' UTC specifier in formatDate()
        floating = true;
    }

    return (
        property + tzParam + ':' + formatDate(timezone, date, false, floating)
    );
}

export function generateCustomAttributes(data: {
    x: [string, string][];
}): string {
    const str = data.x
        .map(([key, value]) => key.toUpperCase() + ':' + escape(value, false))
        .join('\r\n');
    return str.length ? str + '\r\n' : '';
}

export function isDayjs(value: ICalDateTimeValue): value is ICalDayJsStub {
    return (
        typeof value === 'object' &&
        value !== null &&
        !(value instanceof Date) &&
        !isMoment(value) &&
        !isLuxonDate(value) &&
        !isTemporal(value)
    );
}

export function isLuxonDate(
    value: ICalDateTimeValue,
): value is ICalLuxonDateTimeStub {
    return (
        typeof value === 'object' &&
        value !== null &&
        'toJSDate' in value &&
        typeof value.toJSDate === 'function' &&
        !isTemporal(value)
    );
}

export function isMoment(value: ICalDateTimeValue): value is ICalMomentStub {
    return (
        value != null &&
        // @ts-expect-error _isAMomentObject is a private property
        value._isAMomentObject != null &&
        !isTemporal(value)
    );
}
export function isMomentDuration(
    value: unknown,
): value is ICalMomentDurationStub {
    return (
        value !== null &&
        typeof value === 'object' &&
        'asSeconds' in value &&
        typeof value.asSeconds === 'function'
    );
}
export function isMomentTZ(
    value: ICalDateTimeValue,
): value is ICalMomentTimezoneStub {
    return isMoment(value) && 'tz' in value && typeof value.tz === 'function';
}
export function isRRule(value: unknown): value is ICalRRuleStub {
    return (
        value !== null &&
        typeof value === 'object' &&
        'between' in value &&
        typeof value.between === 'function' &&
        typeof value.toString === 'function'
    );
}

export function isTemporal(
    value: ICalDateTimeValue,
): value is
    | ICalTemporalInstantStub
    | ICalTemporalPlainDateStub
    | ICalTemporalPlainDateTimeStub
    | ICalTemporalZonedDateTimeStub {
    return (
        isTemporalZonedDateTime(value) ||
        isTemporalPlainDateTime(value) ||
        isTemporalPlainDate(value) ||
        isTemporalInstant(value)
    );
}

export function isTemporalInstant(
    value: ICalDateTimeValue,
): value is ICalTemporalInstantStub {
    return (
        typeof value === 'object' &&
        value !== null &&
        !isTemporalZonedDateTime(value) &&
        !isTemporalPlainDateTime(value) &&
        !isTemporalPlainDate(value) &&
        'toZonedDateTimeISO' in value &&
        typeof value.toZonedDateTimeISO === 'function' &&
        !('year' in value) &&
        !('timeZoneId' in value)
    );
}

export function isTemporalPlainDate(
    value: ICalDateTimeValue,
): value is ICalTemporalPlainDateStub {
    return (
        typeof value === 'object' &&
        value !== null &&
        !isTemporalZonedDateTime(value) &&
        !isTemporalPlainDateTime(value) &&
        'toPlainDateTime' in value &&
        typeof value.toPlainDateTime === 'function' &&
        'year' in value &&
        typeof value.year === 'number' &&
        'month' in value &&
        typeof value.month === 'number' &&
        'day' in value &&
        typeof value.day === 'number' &&
        !('hour' in value) &&
        !('timeZoneId' in value) &&
        !('epochSeconds' in value)
    );
}

export function isTemporalPlainDateTime(
    value: ICalDateTimeValue,
): value is ICalTemporalPlainDateTimeStub {
    return (
        typeof value === 'object' &&
        value !== null &&
        !isTemporalZonedDateTime(value) &&
        'toZonedDateTime' in value &&
        typeof value.toZonedDateTime === 'function' &&
        'toPlainDate' in value &&
        typeof value.toPlainDate === 'function' &&
        'year' in value &&
        typeof value.year === 'number' &&
        'month' in value &&
        typeof value.month === 'number' &&
        'day' in value &&
        typeof value.day === 'number' &&
        'hour' in value &&
        typeof value.hour === 'number' &&
        'minute' in value &&
        typeof value.minute === 'number' &&
        'second' in value &&
        typeof value.second === 'number' &&
        !('timeZone' in value)
    );
}

export function isTemporalZonedDateTime(
    value: ICalDateTimeValue,
): value is ICalTemporalZonedDateTimeStub {
    return (
        typeof value === 'object' &&
        value !== null &&
        'timeZoneId' in value &&
        typeof value.timeZoneId === 'string' &&
        'toPlainDateTime' in value &&
        typeof value.toPlainDateTime === 'function' &&
        'year' in value &&
        typeof value.year === 'number' &&
        'month' in value &&
        typeof value.month === 'number' &&
        'day' in value &&
        typeof value.day === 'number' &&
        'hour' in value &&
        typeof value.hour === 'number' &&
        'minute' in value &&
        typeof value.minute === 'number' &&
        'second' in value &&
        typeof value.second === 'number'
    );
}

export function isTZDate(value: ICalDateTimeValue): value is ICalTZDateStub {
    return (
        value instanceof Date &&
        'internal' in value &&
        value.internal instanceof Date &&
        'withTimeZone' in value &&
        typeof value.withTimeZone === 'function' &&
        'tzComponents' in value &&
        typeof value.tzComponents === 'function'
    );
}

/**
 * Encodes a property parameter value (RFC 6868) and wraps it in double quotes
 * if RFC 5545 section 3.2 requires it: `;`, `:` and `,` are not allowed in an
 * unquoted parameter value and would otherwise end the parameter.
 */
export function quoteParameterValue(str: string | unknown): string {
    const value = escapeParameterValue(str);
    return /[,:;]/.test(value) ? '"' + value + '"' : value;
}

export function toDate(value: ICalDateTimeValue): Date {
    if (typeof value === 'string' || value instanceof Date) {
        return new Date(value);
    }

    if (isTemporalZonedDateTime(value)) {
        // Convert ZonedDateTime to Instant, then to Date
        const instant = value.toInstant();
        return new Date(instant.epochMilliseconds);
    }

    if (isTemporalPlainDateTime(value)) {
        // PlainDateTime has no timezone, treat as UTC
        return new Date(
            Date.UTC(
                value.year,
                value.month - 1,
                value.day,
                value.hour,
                value.minute,
                value.second,
            ),
        );
    }

    if (isTemporalPlainDate(value)) {
        // PlainDate has no time, treat as midnight UTC
        return new Date(Date.UTC(value.year, value.month - 1, value.day));
    }

    if (isTemporalInstant(value)) {
        // Instant has epochMilliseconds
        return new Date(value.epochMilliseconds);
    }

    if (isLuxonDate(value)) {
        return value.toJSDate();
    }

    return value.toDate();
}

export function toDurationString(seconds: number): string {
    let string = '';

    // RFC 5545 only allows whole seconds, so round the absolute value
    // (keeps rounding symmetric for negative durations)
    const negative = seconds < 0;
    seconds = Math.round(Math.abs(seconds));

    // < 0
    if (negative && seconds > 0) {
        string = '-';
    }

    string += 'P';

    // DAYS
    if (seconds >= 86400) {
        string += Math.floor(seconds / 86400) + 'D';
        seconds %= 86400;
    }
    if (!seconds && string.length > 1) {
        return string;
    }

    string += 'T';

    // HOURS
    if (seconds >= 3600) {
        string += Math.floor(seconds / 3600) + 'H';
        seconds %= 3600;
    }

    // MINUTES
    if (seconds >= 60) {
        string += Math.floor(seconds / 60) + 'M';
        seconds %= 60;
    }

    // SECONDS
    if (seconds > 0) {
        string += seconds + 'S';
    } else if (string.length <= 2) {
        string += '0S';
    }

    return string;
}

export function toJSON(
    value: ICalDateTimeValue | null | undefined,
): null | string | undefined {
    if (!value) {
        return null;
    }
    if (typeof value === 'string') {
        return value;
    }

    // Temporal.ZonedDateTime needs special handling to convert to UTC first
    // as [Timezone] info is not supported as a string input format
    if (isTemporalZonedDateTime(value)) {
        return toJSON(value.withTimeZone('UTC').toPlainDateTime());
    }

    // Temporal types have toJSON() method that returns ISO strings
    if (isTemporal(value)) {
        return value.toJSON();
    }

    return value.toJSON();
}

function isAscii(line: string): boolean {
    for (let i = 0; i < line.length; i++) {
        if (line.charCodeAt(i) > 0x7f) return false;
    }
    return true;
}
