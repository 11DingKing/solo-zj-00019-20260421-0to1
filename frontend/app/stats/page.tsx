'use client'

import { useState, useEffect, useCallback } from 'react'
import { CategoryStat, TrendStat } from '@/types'
import {
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

const API_BASE = '/api'

const COLORS = [
  '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
  '#ec4899', '#06b6d4', '#84cc16', '#f97316', '#6366f1',
]

export default function StatsPage() {
  const [categoryStats, setCategoryStats] = useState<CategoryStat[]>([])
  const [trendStats, setTrendStats] = useState<TrendStat[]>([])
  const [currentDate, setCurrentDate] = useState(new Date())
  const [loading, setLoading] = useState(true)

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth() + 1

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const [categoryRes, trendRes] = await Promise.all([
        fetch(`${API_BASE}/stats/category?year=${year}&month=${month}`),
        fetch(`${API_BASE}/stats/trend`),
      ])
      
      const categoryData = await categoryRes.json()
      const trendData = await trendRes.json()
      
      setCategoryStats(categoryData)
      setTrendStats(trendData)
    } catch (error) {
      console.error('Failed to fetch stats:', error)
    } finally {
      setLoading(false)
    }
  }, [year, month])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleMonthChange = (delta: number) => {
    setCurrentDate(prev => {
      const newDate = new Date(prev)
      newDate.setMonth(newDate.getMonth() + delta)
      return newDate
    })
  }

  const pieData = categoryStats.map((item, index) => ({
    ...item,
    fill: COLORS[index % COLORS.length],
  }))

  const totalAmount = categoryStats.reduce((sum, item) => sum + item.amount, 0)

  const formatMonth = (monthStr: string) => {
    const [year, month] = monthStr.split('-')
    return `${parseInt(month)}月`
  }

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow">
          <p className="font-medium">{payload[0].name}</p>
          <p className="text-income">{`收入: ¥${payload[0].payload.income}`}</p>
          <p className="text-expense">{`支出: ¥${payload[0].payload.expense}`}</p>
        </div>
      )
    }
    return null
  }

  const PieTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      const percentage = totalAmount > 0 ? ((data.amount / totalAmount) * 100).toFixed(1) : 0
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow">
          <p className="font-medium">{data.category}</p>
          <p>{`金额: ¥${data.amount}`}</p>
          <p>{`占比: ${percentage}%`}</p>
        </div>
      )
    }
    return null
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <div className="mb-6">
        <div className="flex justify-between items-center mb-4">
          <button
            onClick={() => handleMonthChange(-1)}
            className="px-4 py-2 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
          >
            ← 上月
          </button>
          <h2 className="text-xl font-semibold">
            {year}年{month}月 统计
          </h2>
          <button
            onClick={() => handleMonthChange(1)}
            className="px-4 py-2 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
          >
            下月 →
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-8 text-gray-500">加载中...</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">本月支出分类占比</h3>
            {pieData.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                暂无支出数据
              </div>
            ) : (
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ category, amount, percent }) => 
                        `${category}: ¥${amount} (${(percent * 100).toFixed(0)}%)`
                      }
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="amount"
                      nameKey="category"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<PieTooltip />} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">近6个月收支趋势</h3>
            {trendStats.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                暂无趋势数据
              </div>
            ) : (
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={trendStats}
                    margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis
                      dataKey="month"
                      tickFormatter={formatMonth}
                      stroke="#6b7280"
                    />
                    <YAxis stroke="#6b7280" />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="income"
                      name="收入"
                      stroke="#10b981"
                      strokeWidth={2}
                      dot={{ fill: '#10b981' }}
                      activeDot={{ r: 8 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="expense"
                      name="支出"
                      stroke="#ef4444"
                      strokeWidth={2}
                      dot={{ fill: '#ef4444' }}
                      activeDot={{ r: 8 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="bg-white rounded-lg shadow p-6 lg:col-span-2">
            <h3 className="text-lg font-semibold mb-4">本月支出明细</h3>
            {categoryStats.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                暂无支出数据
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 text-gray-600 font-medium">分类</th>
                      <th className="text-right py-3 px-4 text-gray-600 font-medium">金额</th>
                      <th className="text-right py-3 px-4 text-gray-600 font-medium">占比</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categoryStats
                      .sort((a, b) => b.amount - a.amount)
                      .map((stat, index) => (
                        <tr key={stat.category} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <div className="flex items-center">
                              <div
                                className="w-3 h-3 rounded-full mr-3"
                                style={{ backgroundColor: COLORS[index % COLORS.length] }}
                              />
                              {stat.category}
                            </div>
                          </td>
                          <td className="py-3 px-4 text-right font-medium">
                            ¥{stat.amount.toFixed(2)}
                          </td>
                          <td className="py-3 px-4 text-right text-gray-600">
                            {totalAmount > 0
                              ? ((stat.amount / totalAmount) * 100).toFixed(1)
                              : 0}%
                          </td>
                        </tr>
                      ))}
                    <tr className="bg-gray-50 font-medium">
                      <td className="py-3 px-4">合计</td>
                      <td className="py-3 px-4 text-right text-expense">
                        ¥{totalAmount.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-right">100%</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
