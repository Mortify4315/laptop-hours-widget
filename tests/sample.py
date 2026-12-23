"""Five months of made-up activity, up to an hour ago."""
import datetime as d
import random

random.seed(4)
now = d.datetime.now().replace(second=0, microsecond=0) - d.timedelta(hours=1)
for ago in range(150, -1, -1):
    day = (now - d.timedelta(days=ago)).replace(hour=0, minute=0)
    if day.weekday() > 4 and random.random() < 0.65:
        continue
    t = day + d.timedelta(minutes=random.randint(510, 600))
    end = min(day + d.timedelta(minutes=random.randint(1020, 1410)), now)
    while t < end:
        for _ in range(random.randint(25, 170)):
            if t < end:
                print(int(t.timestamp()) // 60, t.strftime("%Y-%m-%d %H:%M"))
            t += d.timedelta(minutes=1)
        t += d.timedelta(minutes=random.randint(8, 75))
