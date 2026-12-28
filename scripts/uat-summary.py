"""Summarize de-identified task observations. No sample people or timings are preloaded."""
import csv
import math
import re
import statistics
import sys
from pathlib import Path


def summarize(rows):
    participants, attempts, defects = set(), set(), set()
    completed = timeouts = 0
    times = []
    for line, row in enumerate(rows, 2):
        if not any(row.values()):
            continue
        person = row['Participant ID'].strip()
        task = row['Task ID'].strip()
        done = row['Completed unaided (yes/no)'].lower().strip()
        timeout = row['Timeout'].lower().strip()
        if not re.fullmatch(r'P[1-9][0-9]*', person) or not task:
            raise ValueError(f'Line {line}: use a code like P1 and a task ID')
        if (person, task) in attempts:
            raise ValueError(f'Line {line}: duplicate participant and task')
        if done not in ('yes','no') or timeout not in ('yes','no') or done == timeout == 'yes':
            raise ValueError(f'Line {line}: check completion and timeout values')
        seconds = float(row['Seconds'])
        if not math.isfinite(seconds) or seconds <= 0:
            raise ValueError(f'Line {line}: invalid seconds')
        participants.add(person)
        attempts.add((person, task))
        completed += done == 'yes'
        timeouts += timeout == 'yes'
        times.append(seconds)
        defects.update(re.findall(r'DEF-\d+', row['DEF link'].upper()))
    if not attempts:
        return 'No observations recorded. Completion rate and median unavailable.'
    return (f'Participants {len(participants)} | Attempts {len(attempts)} | '
            f'Unaided {completed}/{len(attempts)} ({completed/len(attempts):.1%}) | '
            f'Median seconds (all attempts) {statistics.median(times):g} | '
            f'Timeouts {timeouts} | Unique linked defect IDs {len(defects)}')


if __name__ == '__main__':
    source = Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parents[1]/'docs/round2/uat-observations.csv'
    with source.open(encoding='utf-8-sig', newline='') as stream:
        print(summarize(csv.DictReader(stream)))
