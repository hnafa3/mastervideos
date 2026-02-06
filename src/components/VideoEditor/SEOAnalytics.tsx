import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
} from "recharts";
import { TrendingUp, Target, Eye, Share2, ShoppingBag } from "lucide-react";

const rankingData = [
  { day: "Seg", google: 45, tiktok: 65 },
  { day: "Ter", google: 52, tiktok: 70 },
  { day: "Qua", google: 48, tiktok: 75 },
  { day: "Qui", google: 61, tiktok: 82 },
  { day: "Sex", google: 75, tiktok: 88 },
  { day: "Sáb", google: 82, tiktok: 92 },
  { day: "Dom", google: 89, tiktok: 95 },
];

const keywordsData = [
  { keyword: "viral video", score: 92, trend: "+12%" },
  { keyword: "tiktok trends", score: 88, trend: "+8%" },
  { keyword: "youtube shorts", score: 85, trend: "+15%" },
  { keyword: "edição rápida", score: 78, trend: "+5%" },
  { keyword: "cortes virais", score: 75, trend: "+20%" },
];

const platformData = [
  { name: "TikTok", value: 45, color: "#00f2ea" },
  { name: "YouTube", value: 30, color: "#ff0000" },
  { name: "Instagram", value: 15, color: "#e4405f" },
  { name: "Google", value: 10, color: "#4285f4" },
];

const shopPredictions = [
  { product: "Curso de Edição", potential: 95 },
  { product: "Template Pack", potential: 88 },
  { product: "Preset Audio", potential: 82 },
  { product: "VFX Bundle", potential: 76 },
];

const chartConfig = {
  google: { label: "Google", color: "#4285f4" },
  tiktok: { label: "TikTok", color: "#00f2ea" },
};

export const SEOAnalytics = () => {
  return (
    <div className="space-y-4">
      {/* Header Stats */}
      <div className="grid grid-cols-4 gap-3">
        <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 border-blue-500/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-blue-500" />
              <span className="text-xs text-muted-foreground">SEO Score</span>
            </div>
            <p className="text-2xl font-bold mt-1">87/100</p>
            <Badge variant="secondary" className="mt-1 text-xs bg-blue-500/20 text-blue-400">
              +12% esta semana
            </Badge>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-cyan-500/10 to-cyan-600/5 border-cyan-500/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Eye className="w-5 h-5 text-cyan-500" />
              <span className="text-xs text-muted-foreground">Views Est.</span>
            </div>
            <p className="text-2xl font-bold mt-1">125K</p>
            <Badge variant="secondary" className="mt-1 text-xs bg-cyan-500/20 text-cyan-400">
              Próx. 7 dias
            </Badge>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-pink-500/10 to-pink-600/5 border-pink-500/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Share2 className="w-5 h-5 text-pink-500" />
              <span className="text-xs text-muted-foreground">Viral Score</span>
            </div>
            <p className="text-2xl font-bold mt-1">8.5/10</p>
            <Badge variant="secondary" className="mt-1 text-xs bg-pink-500/20 text-pink-400">
              Alto potencial
            </Badge>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-500/10 to-orange-600/5 border-orange-500/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-orange-500" />
              <span className="text-xs text-muted-foreground">TikTok Shop</span>
            </div>
            <p className="text-2xl font-bold mt-1">92%</p>
            <Badge variant="secondary" className="mt-1 text-xs bg-orange-500/20 text-orange-400">
              Conversão prev.
            </Badge>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-2 gap-4">
        {/* Ranking Prediction Chart */}
        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Target className="w-4 h-4 text-primary" />
              Previsão de Ranking
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[200px] w-full">
              <AreaChart data={rankingData}>
                <defs>
                  <linearGradient id="colorGoogle" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4285f4" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#4285f4" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorTiktok" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00f2ea" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#00f2ea" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" />
                <XAxis dataKey="day" className="text-xs" />
                <YAxis className="text-xs" />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area
                  type="monotone"
                  dataKey="google"
                  stroke="#4285f4"
                  fillOpacity={1}
                  fill="url(#colorGoogle)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="tiktok"
                  stroke="#00f2ea"
                  fillOpacity={1}
                  fill="url(#colorTiktok)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Platform Distribution */}
        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Distribuição por Plataforma</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <div className="h-[180px] w-[180px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={platformData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {platformData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2">
              {platformData.map((item) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-sm">{item.name}</span>
                  <span className="text-sm text-muted-foreground ml-auto">
                    {item.value}%
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-2 gap-4">
        {/* Keywords Performance */}
        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">🔑 Keywords em Alta</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {keywordsData.map((item, index) => (
                <div key={item.keyword} className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground w-4">
                    #{index + 1}
                  </span>
                  <span className="text-sm flex-1">{item.keyword}</span>
                  <div className="w-24 h-2 bg-secondary rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-primary to-cyan-500 rounded-full"
                      style={{ width: `${item.score}%` }}
                    />
                  </div>
                  <Badge variant="outline" className="text-xs text-green-500 border-green-500/30">
                    {item.trend}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* TikTok Shop Predictions */}
        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-orange-500" />
              TikTok Shop - Produtos Recomendados
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                potential: { label: "Potencial", color: "#f97316" },
              }}
              className="h-[160px] w-full"
            >
              <BarChart data={shopPredictions} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} className="text-xs" />
                <YAxis dataKey="product" type="category" width={100} className="text-xs" />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="potential" fill="#f97316" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
