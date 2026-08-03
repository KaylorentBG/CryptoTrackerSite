'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import * as LightweightCharts from 'lightweight-charts';

import type { ISeriesApi, SeriesType ,UTCTimestamp } from 'lightweight-charts';
//Helper functions
// Simple Moving Average Calculation Helper
function calculateSMA(data: { time: any; value: number }[], period: number = 20) {
  const smaData = [];
  for (let i = 0; i < data.length; i++) {
    if (i < period - 1) continue;
    let sum = 0;
    for (let j = 0; j < period; j++) {
      sum += data[i - j].value;
    }
    smaData.push({
      time: data[i].time,
      value: sum / period,
    });
  }
  return smaData;
}

//render chart
type Canvas ={
  showSMA : boolean;
  onHover: ((data:any)=>void);
  history:{time:UTCTimestamp ; value:number}[];
  seriesRef:React.MutableRefObject<any>;
  active:boolean;
  
};
export default function ChartCanvas({history , showSMA , onHover, seriesRef, active}:Canvas)
{
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const smaSeriesRef = useRef<any>(null);
  useEffect(() => {
      if (!chartContainerRef.current || history.length === 0) return;
  
      chartContainerRef.current.innerHTML = '';
  
      const baselinePrice = history[0].value;
  
      const chart = LightweightCharts.createChart(chartContainerRef.current, {
        layout: {
          background: { type: LightweightCharts.ColorType.Solid, color: '#0f172a' },
          textColor: '#94a3b8',
        },
        grid: {
          vertLines: { color: '#1e293b' },
          horzLines: { color: '#1e293b' },
        },
        crosshair: {
          vertLine: { color: '#64748b', width: 1, style: 3 },
          horzLine: { color: '#64748b', width: 1, style: 3 },
        },
        width: chartContainerRef.current.clientWidth || 700,
        height: 380,
        timeScale: {
          timeVisible: true,
          secondsVisible: false,
        },
      });
  
      const BaselineSeriesType = (LightweightCharts as any).BaselineSeries;
  
      const baselineSeries = chart.addSeries(BaselineSeriesType, {
        baseValue: { type: 'price', price: baselinePrice },
        lineWidth: 2 as const,
        topLineColor: '#22c55e',
        topFillColor1: 'rgba(34, 197, 94, 0.4)',
        topFillColor2: 'rgba(34, 197, 94, 0.05)',
        bottomLineColor: '#ef4444',
        bottomFillColor1: 'rgba(239, 68, 68, 0.05)',
        bottomFillColor2: 'rgba(239, 68, 68, 0.4)',
      });
  
      baselineSeries.setData(history);
      seriesRef.current = baselineSeries;
  
      if (showSMA && history.length > 20) {
        const LineSeriesType = (LightweightCharts as any).LineSeries;
        const smaSeries = chart.addSeries(LineSeriesType, {
          color: '#f59e0b',
          lineWidth: 2,
          title: '20 SMA',
        });
        const smaData = calculateSMA(history, 20);
        smaSeries.setData(smaData);
        smaSeriesRef.current = smaSeries;
      }
  
      chart.timeScale().fitContent();
  
      chart.subscribeCrosshairMove((param) => {
        if (
          !param.time ||
          param.point === undefined ||
          param.point.x < 0 ||
          param.point.x > chartContainerRef.current!.clientWidth ||
          param.point.y < 0 ||
          param.point.y > chartContainerRef.current!.clientHeight
        ) {
          onHover(null);
          return;
        }
  
        const seriesData = param.seriesData.get(baselineSeries) as { value: number; time: number } | undefined;
  
        if (seriesData) {
          const hoveredPrice = seriesData.value;
          const pct = ((hoveredPrice - baselinePrice) / baselinePrice) * 100;
  
          const dateObj = new Date((param.time as number) * 1000);
          const formattedTime = dateObj.toLocaleString(undefined, {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          });
  
          onHover({
            price: hoveredPrice,
            time: formattedTime,
            percentChange: pct,
          });
        }
      });
  
      const handleResize = () => {
        if (chartContainerRef.current) {
          chart.applyOptions({ width: chartContainerRef.current.clientWidth });
        }
      };
  
      window.addEventListener('resize', handleResize);
  
      return () => {
        window.removeEventListener('resize', handleResize);
        chart.remove();
        seriesRef.current = null;
        smaSeriesRef.current = null;
      };
    }, [history, showSMA]);
    return (
      <div
        ref={chartContainerRef}
        style={{
          width: '100%',
          height: '380px',
          borderRadius: '12px',
          overflow: 'hidden',
          border: '1px solid #334155',
          position: 'relative',
        }}
      >
        {active && (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', color: '#94a3b8' }}>
            Loading timeframe...
          </div>
        )}
      </div>
    )
  }