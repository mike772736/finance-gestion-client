import { LineChart, Line, XAxis, YAxis, Tooltip } from "recharts";

const data = [
  { name: "Jan", revenue: 400, expense: 200 },
  { name: "Feb", revenue: 300, expense: 250 },
  { name: "Mar", revenue: 500, expense: 350 },
];

function Finance() {
  return (

    <LineChart width={500} height={300} data={data}>
      <XAxis dataKey="name" />
      <YAxis />
      <Tooltip />
      <Line type="monotone" dataKey="revenue" />
      <Line type="monotone" dataKey="expense" />
    </LineChart>

  );
}

export default Finance;