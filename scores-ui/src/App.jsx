import React, { useState, useEffect } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';

export default function StudentScoresChart() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchScores() {
      try {
        const response = await fetch('http://localhost:3001/api/scores');
        if (!response.ok) throw new Error('API request failed');
        const data = await response.json();
        setStudents(data.scores);
      } catch (error) {
        // Fallback sample data if the backend isn't running yet
        console.warn('Using fallback data:', error.message);
        setStudents([
          { student_name: 'Alice', score: 88 },
          { student_name: 'Bob', score: 74 },
          { student_name: 'Charlie', score: 95 },
          { student_name: 'Diana', score: 82 },
          { student_name: 'Evan', score: 69 }
        ]);
      } finally {
        setLoading(false);
      }
    }

    fetchScores();
  }, []);

  if (loading) return <p>Loading student scores...</p>;

  // Calculate average score
  const averageScore =
    students.length > 0
      ? Number(
          (
            students.reduce((sum, student) => sum + student.score, 0) /
            students.length
          ).toFixed(2)
        )
      : 0;

  return (
    <div style={{ width: '100%', maxWidth: 700, margin: '2rem auto', fontFamily: 'sans-serif' }}>
      <h2>Student Test Scores</h2>
      <p style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>
        Class Average: {averageScore}%
      </p>

      <div style={{ width: '100%', height: 350 }}>
        <ResponsiveContainer>
          <BarChart data={students} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="student_name" />
            <YAxis domain={[0, 100]} />
            <Tooltip formatter={(value) => [`${value}%`, 'Score']} />
            <Bar dataKey="score" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            <ReferenceLine
              y={averageScore}
              stroke="#ef4444"
              strokeDasharray="4 4"
              label={{ value: `Avg: ${averageScore}%`, position: 'insideTopRight', fill: '#ef4444' }}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
