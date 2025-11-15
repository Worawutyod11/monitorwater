import Head from 'next/head';
import { useEffect, useState } from 'react';
import WaterChart from '@/components/WaterChart';
import StatusBox from '@/components/StatusBox';
import SonoffControl from '@/components/SonoffControl';
import Image from 'next/image';

interface WaterData {
  time: number;
  value: number;
}

interface MonitorData {
  gateway: string;
  node: string;
  sonoff: string;
  power: string;
  water: WaterData[];
  temp: number | null;
}

export default function Home() {
  const [data, setData] = useState<MonitorData>({
    gateway: 'offline',
    node: 'offline',
    sonoff: 'offline',
    power: 'OFF',
    water: [],
    temp: null,
  });

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`${apiUrl}/api/data`);
        
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        
        const newData = await res.json();
        setData(newData);
      } catch (err) {
        console.error('❌ Backend connection failed:', err);
        console.log('🔍 Make sure backend is running: cd backend && node dist/main.js');
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 1000);

    return () => clearInterval(interval);
  }, [apiUrl]);

  const handleToggle = async () => {
    const newState = data.power === 'ON' ? 'OFF' : 'ON';

    try {
      const res = await fetch(`${apiUrl}/api/toggle`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ state: newState }),
      });

      const result = await res.json();
      //console.log('✅ MQTT command sent:', result);
    } catch (err) {
      console.error('❌ Failed to send toggle command:', err);
    }
  };

  return (
    <>
      <Head>
        <title>Monitor Water System</title>
        <meta name="description" content="Water monitoring dashboard" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="container">
        <div className="text-title">
          <h1>Monitor Water System</h1>
        </div>
        <div className="img-box">
          <Image
            src="https://www.artroninnovative.co.th/assets/img/artron-logo.webp"
            alt="artron-logo"
            width={200}
            height={50}
            priority
          />
        </div>

        {/* Graph */}
        <div className="graph-section">
          <h2>Water Level Graph</h2>
          <WaterChart waterData={data.water} />
        </div>

        {/* Status section */}
        <div className="right-section">
          <div className="top-row">
            <StatusBox title="Gateway" status={data.gateway} image="/gateway-icon.jpg" />
            <StatusBox title="Node" status={data.node} image="/node.png" />
          </div>

          <SonoffControl
            sonoffStatus={data.sonoff}
            powerStatus={data.power}
            temperature={data.temp}
            onToggle={handleToggle}
          />
        </div>
      </div>
    </>
  );
}
