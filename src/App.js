import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import {
  LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend,
  ResponsiveContainer
} from 'recharts';

const GradientBg = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #232526 0%, #090909 70%, #4682b4 100%);
  color: #fff;
  font-family: 'Montserrat', sans-serif;
  padding: 2rem;
`;

const Title = styled.h1`
  font-size: 2.5rem;
  text-align: center;
  margin-bottom: 2rem;
  letter-spacing: 2px;
  font-weight: 800;
`;

const ValuesBoxWrapper = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 1.8rem;
  margin: 1.5rem 0;
`;

const ValueBox = styled.div`
  background: linear-gradient(120deg, #222 80%, #4682b4 100%);
  border-radius: 20px;
  box-shadow: 0 8px 24px rgba(0,0,0,.4);
  padding: 1.5rem 1.8rem;
  width: 160px;
  text-align: center;
  font-size: 1.1rem;
  font-weight: 600;
  color: ${({status}) =>
    status === 'good' ? '#9effa6' :
    status === 'alert' ? '#ff6b6b' : '#eee'};
`;

const StatusBox = styled.div`
  margin-top: 2rem;
  text-align: center;
  padding: 1rem 0;
  border-radius: 16px;
  background: ${({status}) =>
    status === 'Safe'
    ? 'linear-gradient(90deg, #56ba45 60%, #bbffc9 100%)'
    : 'linear-gradient(90deg, #ff3a3a 60%, #ffbebe 100%)'};
  font-size: 1.3rem;
  font-weight: bold;
  letter-spacing: 2px;
`;

const Description = styled.p`
  text-align: center;
  margin-bottom: 2.2rem;
  font-size: 1.1rem;
  color: #dde4ec;
`;

const UpdateTimestamp = styled.div`
  text-align: center;
  font-style: italic;
  color: #aaa;
  font-size: 1rem;
  margin-bottom: 1rem;
`;

const AnalyticsContainer = styled.div`
  background: rgba(34,34,34,0.82);
  border-radius: 22px;
  padding: 2rem;
  margin-top: 2rem;
  box-shadow: 0 8px 16px rgba(0,0,0,.13);
`;

const LABELS = [
  {label: 'Temperature (°C)', color: '#ffa726', key:'temperature'},
  {label: 'Humidity (%)', color: '#29b6f6', key:'humidity'},
  {label: 'SO₂ (ppm)', color: '#b37dee', key:'so2'},
  {label: 'HO (ppm)', color: '#ffb74d', key:'ho'},
  {label: 'PM2.5 (µg/m³)', color: '#f44336', key:'pm25'},
  {label: 'VOCs (ppm)', color: '#9c27b0', key:'vocs'},
  {label: 'Noise (dB)', color: '#2196f3', key:'noise'},
  {label: 'Light (lux)', color: '#ffeb3b', key:'light'},
];

// Comfort logic now uses only temperature and humidity
function getComfortStatus({temperature, humidity}) {
  if (temperature >= 18 && temperature <= 27 && humidity >= 30 && humidity <= 65) {
    return {status: "Safe", prediction: "Comfortable indoor environment"};
  }
  return {status: "Unsafe", prediction: "Attention required"};
}

function getStatusColor(key, value) {
  switch(key) {
    case 'temperature': return value >= 18 && value <= 27 ? 'good' : 'alert';
    case 'humidity': return value >= 30 && value <= 65 ? 'good' : 'alert';
    case 'pm25': return value <= 35 ? 'good' : 'alert';
    case 'vocs': return value <= 0.5 ? 'good' : 'alert';
    case 'noise': return value <= 60 ? 'good' : 'alert';
    case 'light': return value >= 100 && value <= 1000 ? 'good' : 'alert';
    default: return 'neutral';
  }
}

function App() {
  const [values, setValues] = useState({
    temperature: '--', humidity: '--', so2: '--', ho: '--',
    pm25: '--', vocs: '--', noise: '--', light: '--'
  });
  const [timestamp, setTimestamp] = useState('');
  const [history, setHistory] = useState([]);
  const timer = useRef(null);

  useEffect(() => {
    timer.current = setInterval(() => {
      const newValues = {
        temperature: +(18 + Math.random() * 9).toFixed(1),
        humidity: +(35 + Math.random() * 30).toFixed(1),
        so2: +(0.5 + Math.random() * 0.5).toFixed(2),
        ho: +(0.3 + Math.random() * 0.4).toFixed(2),
        pm25: +(10 + Math.random() * 30).toFixed(1),
        vocs: +(0.2 + Math.random() * 0.5).toFixed(2),
        noise: +(45 + Math.random() * 25).toFixed(1),
        light: +(80 + Math.random() * 1050).toFixed(0),
      };

      setValues(newValues);
      const now = new Date();
      setTimestamp(now.toLocaleString());

      setHistory(prev =>
        [...prev.slice(-49), {...newValues, time: now.toLocaleTimeString()}]
      );
    }, 2000);

    return () => clearInterval(timer.current);
  }, []);

  const comfort = getComfortStatus(values);

  return (
    <GradientBg>
      <Title>Classroom Indoor Climate Analytics</Title>
      <Description>
        Live monitoring of environmental conditions in Karunya Institute of Technology and Science, Coimbatore
      </Description>
      <UpdateTimestamp>Last update: {timestamp}</UpdateTimestamp>

      <ValuesBoxWrapper>
        {LABELS.map(({label, color, key}) => (
          <ValueBox key={key} status={getStatusColor(key, values[key])}>
            <div>{label}</div>
            <h2 style={{color}}>{values[key]}{key==='light' ? ' lux' : key==='noise' ? ' dB' : key==='pm25' ? ' µg/m³' : key==='vocs' ? ' ppm' : (key === 'temperature' ? ' °C' : key==='humidity' ? ' %' : key==='so2' || key==='ho' ? ' ppm' : '')}</h2>
          </ValueBox>
        ))}
      </ValuesBoxWrapper>

      <StatusBox status={comfort.status}>
        Status: {comfort.status} — {comfort.prediction}
      </StatusBox>

      <AnalyticsContainer>
        <h3 style={{color:'#fff', textAlign:'center', marginBottom: '22px'}}>Historical Sensor Data Trends</h3>
        <ResponsiveContainer width="100%" height={360}>
          <LineChart data={history}>
            <CartesianGrid stroke="#444" />
            <XAxis dataKey="time" stroke="#fafbfa" minTickGap={20} />
            <YAxis stroke="#fafbfa" />
            <Tooltip />
            <Legend />
            {LABELS.map(({label, color, key}) => (
              <Line
                key={key}
                type="monotone"
                dataKey={key}
                stroke={color}
                dot={false}
                name={label}
                strokeWidth={2}
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </AnalyticsContainer>
    </GradientBg>
  );
}

export default App;
