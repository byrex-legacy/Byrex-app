import datetime as dt, json, time
import dukascopy_python as d
from dukascopy_python.instruments import I_XAU_USD, I_XAG_USD
now=dt.datetime.now(dt.timezone.utc).replace(tzinfo=None)
for inst in (I_XAU_USD,I_XAG_USD):
    t=time.time()
    h=list(d.fetch_candles(inst,1,d.TimeUnit.HOUR,d.OfferSide.BID,now-dt.timedelta(days=60),now))
    print(inst,'hourly',len(h),round(time.time()-t,1),'s')
    for c in h:
        ts=c.timestamp.strftime('%Y-%m-%dT%H:%M')
        if '2026-12-10T12'<=ts<='2026-12-11T22': print(ts,c.open,c.high,c.low,c.close)
    print('last',h[-1].timestamp,h[-1].close)
    t=time.time()
    D=list(d.fetch_candles(inst,1,d.TimeUnit.DAY,d.OfferSide.BID,now-dt.timedelta(days=365),now))
    print('daily',len(D),round(time.time()-t,1),'s',D[-1].timestamp,D[-1].close, D[-3].timestamp)
