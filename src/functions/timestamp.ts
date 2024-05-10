import dayjs from 'dayjs'
import {DiscordTimestampFormat} from "types/DiscordTimestampFormat"

export default function ({
  date, format
}: {
  date: Date;
  format?:  "long_date" | "short_date" | "long_time" | "short_time" | "long_date_time" | "short_date_time" | "relative_time";
}): {date?: string; discord_timestamp?: string; time_difference: number; difference_in_minutes: number;} {
  const currentTime = new Date();
  const timestamp = Math.floor(date.getTime() / 1000);
  const timeDifference = Math.abs(currentTime.getTime() - date.getTime());
  const differenceInMinutes = Math.ceil(timeDifference / (1000 * 60));

  const discord_format: {[key: string]: DiscordTimestampFormat} = {
    "long_date": "D",
    "short_date": "d",
    "long_time": "T",
    "short_time": "t",
    "long_date_time": "F",
    "short_date_time": "f",
    "relative_time": "R"
  }

  const date_format: {[key: string]: string} = {
    'long_date': 'MMMM D, YYYY',
    'short_date': 'MM/DD/YYYY',
    'long_time': 'hh:mm:ss A',
    'short_time': 'hh:mm A',
    'long_date_time': 'dddd, MMMM D, YYYY hh:mm:ss A',
    'short_date_time': 'MMMM D, YYYY hh:mm',
    "relative_time": "ddd hA"
  }

  const formattedDate = dayjs(date).format(date_format[format || "long_date"]);

  return {
    ...(format && {
      date: formattedDate,
      discord_timestamp: `<t:${timestamp}:${discord_format[format]}>`,
    }),
    time_difference: timeDifference,
    difference_in_minutes: differenceInMinutes,
  }
}