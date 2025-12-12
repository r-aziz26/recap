import React, { useState, useEffect } from 'react';
import { TrendingUp, Building2, CreditCard, Package, Users, Calendar, BarChart3, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { unitKerjaService, edcService, monthlyService } from '../services/apiService';

interface DashboardPageProps {
  selectedYear: number;
}

const DashboardPage: React.FC<DashboardPageProps> = ({ selectedYear }) => {
  const [stats, setStats] = useState({
    totalUnitKerja: 0,
    totalEdc: 0,
    totalRevenue: 0,
    totalLocations: 0,
    paidThisMonth: 0,
    pendingPayments: 0,
    loading: true
  });

  const [recentActivity, setRecentActivity] = useState([
    { id: 1, type: 'payment', location: 'Kantor Pusat Jakarta', amount: 100000, status: 'completed', time: '2 jam lalu' },
    { id: 2, type: 'edc', location: 'Mall Central Park', amount: 135000, status: 'pending', time: '4 jam lalu' },
    { id: 3, type: 'payment', location: 'Cabang Bandung', amount: 100000, status: 'completed', time: '6 jam lalu' },
    { id: 4, type: 'edc', location: 'Toko Modern Plaza', amount: 35000, status: 'completed', time: '1 hari lalu' }
  ]);

  useEffect(() => {
    const loadDashboardStats = async () => {
      try {
        setStats(prev => ({ ...prev, loading: true }));
        
        const [unitKerjaResponse, edcResponse, monthlyResponse] = await Promise.all([
          unitKerjaService.getAll(selectedYear),
          edcService.getAll(selectedYear),
          monthlyService.getSummary(selectedYear)
        ]);

        let totalUnitKerja = 0;
        let totalEdc = 0;
        let totalLocations = 0;
        let paidThisMonth = 0;
        let pendingPayments = 0;

        const currentMonth = new Date().getMonth(); // 0-11
        const monthKeys = ['jan', 'feb', 'mar', 'apr', 'mei', 'jun', 'jul', 'agu', 'sep', 'okt', 'nov', 'des'];
        const currentMonthKey = monthKeys[currentMonth];

        if (unitKerjaResponse.status === 'success') {
          totalUnitKerja = unitKerjaResponse.data.reduce((sum: number, item: any) => sum + item.total, 0);
          totalLocations += unitKerjaResponse.data.length;
          
          // Count paid and pending for current month
          unitKerjaResponse.data.forEach((item: any) => {
            if (item[currentMonthKey]) {
              paidThisMonth += item.tarif;
            } else {
              pendingPayments += item.tarif;
            }
          });
        }

        if (edcResponse.status === 'success') {
          totalEdc = edcResponse.data.reduce((sum: number, item: any) => sum + item.total, 0);
          totalLocations += edcResponse.data.length;
          
          // Count paid and pending for current month
          edcResponse.data.forEach((item: any) => {
            if (item[currentMonthKey]) {
              paidThisMonth += item.tagihan;
            } else {
              pendingPayments += item.tagihan;
            }
          });
        }

        let totalRevenue = 0;
        if (monthlyResponse.status === 'success') {
          totalRevenue = monthlyResponse.yearly_total || (totalUnitKerja + totalEdc);
        }

        setStats({
          totalUnitKerja,
          totalEdc,
          totalRevenue,
          totalLocations,
          paidThisMonth,
          pendingPayments,
          loading: false
        });
      } catch (error) {
        console.error('Error loading dashboard stats:', error);
        setStats(prev => ({ ...prev, loading: false }));
      }
    };

    loadDashboardStats();
  }, [selectedYear]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'payment':
        return <Building2 className="w-4 h-4" />;
      case 'edc':
        return <CreditCard className="w-4 h-4" />;
      default:
        return <Package className="w-4 h-4" />;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'failed':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const statCards = [
    {
      title: 'Total Pendapatan',
      value: formatCurrency(stats.totalRevenue),
      icon: TrendingUp,
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20',
      textColor: 'text-blue-600 dark:text-blue-400',
      change: '+12.5%',
      changeType: 'increase'
    },
    {
      title: 'Unit Kerja',
      value: formatCurrency(stats.totalUnitKerja),
      icon: Building2,
      color: 'from-green-500 to-green-600',
      bgColor: 'bg-gradient-to-r from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20',
      textColor: 'text-green-600 dark:text-green-400',
      change: '+8.2%',
      changeType: 'increase'
    },
    {
      title: 'EDC & CCTV',
      value: formatCurrency(stats.totalEdc),
      icon: CreditCard,
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-gradient-to-r from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20',
      textColor: 'text-purple-600 dark:text-purple-400',
      change: '+15.7%',
      changeType: 'increase'
    },
    {
      title: 'Total Lokasi',
      value: stats.totalLocations.toString(),
      icon: Package,
      color: 'from-orange-500 to-orange-600',
      bgColor: 'bg-gradient-to-r from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20',
      textColor: 'text-orange-600 dark:text-orange-400',
      change: '+3',
      changeType: 'increase'
    }
  ];

  if (stats.loading) {
    return (
      <div className="p-6 space-y-6">
        {/* Header Skeleton */}
        <div className="animate-pulse">
          <div className="h-8 bg-gray-300 dark:bg-gray-700 rounded w-1/3 mb-2"></div>
          <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-1/2"></div>
        </div>

        {/* Stats Cards Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 animate-pulse">
              <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-1/2 mb-4"></div>
              <div className="h-8 bg-gray-300 dark:bg-gray-700 rounded w-3/4"></div>
            </div>
          ))}
        </div>

        {/* Content Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 animate-pulse">
            <div className="h-6 bg-gray-300 dark:bg-gray-700 rounded w-1/3 mb-4"></div>
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-16 bg-gray-300 dark:bg-gray-700 rounded"></div>
              ))}
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 animate-pulse">
            <div className="h-6 bg-gray-300 dark:bg-gray-700 rounded w-1/2 mb-4"></div>
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-12 bg-gray-300 dark:bg-gray-700 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 bg-gray-50 dark:bg-gray-900 min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Dashboard Overview
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Selamat datang kembali! Berikut ringkasan data pembayaran tahun {selectedYear}
          </p>
        </div>
        <div className="mt-4 sm:mt-0 flex items-center space-x-3">
          <div className="flex items-center px-3 py-2 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
            <Calendar className="w-4 h-4 text-gray-500 mr-2" />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Tahun {selectedYear}
            </span>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <div key={index} className={`${stat.bgColor} rounded-xl shadow-sm p-6 border border-gray-200/50 dark:border-gray-700/50 transition-all duration-200 hover:shadow-md hover:scale-105`}>
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                  {stat.title}
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  {stat.value}
                </p>
                <div className="flex items-center">
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                    stat.changeType === 'increase' 
                      ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' 
                      : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                  }`}>
                    {stat.change}
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400 ml-2">vs bulan lalu</span>
                </div>
              </div>
              <div className={`p-3 rounded-xl bg-gradient-to-r ${stat.color} shadow-lg`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200/50 dark:border-gray-700/50">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Aktivitas Terbaru
              </h3>
              <button className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium">
                Lihat Semua
              </button>
            </div>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200">
                  <div className="flex items-center space-x-4">
                    <div className={`p-2 rounded-lg ${
                      activity.type === 'payment' 
                        ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' 
                        : 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400'
                    }`}>
                      {getActivityIcon(activity.type)}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {activity.location}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {formatCurrency(activity.amount)} • {activity.time}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(activity.status)}
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                      activity.status === 'completed' 
                        ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                        : activity.status === 'pending'
                        ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                        : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                    }`}>
                      {activity.status === 'completed' ? 'Selesai' : activity.status === 'pending' ? 'Pending' : 'Gagal'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Stats & Actions */}
        <div className="space-y-6">
          {/* Monthly Summary */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200/50 dark:border-gray-700/50 p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Ringkasan Bulan Ini
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <div className="flex items-center space-x-3">
                  <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Terbayar</span>
                </div>
                <span className="text-sm font-bold text-green-600 dark:text-green-400">
                  {formatCurrency(stats.paidThisMonth)}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Clock className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Pending</span>
                </div>
                <span className="text-sm font-bold text-yellow-600 dark:text-yellow-400">
                  {formatCurrency(stats.pendingPayments)}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200/50 dark:border-gray-700/50 p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Aksi Cepat
            </h3>
            <div className="space-y-3">
              <button className="w-full text-left p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200 group">
                <div className="flex items-center">
                  <Building2 className="w-5 h-5 text-blue-600 dark:text-blue-400 mr-3 group-hover:scale-110 transition-transform duration-200" />
                  <span className="text-gray-900 dark:text-white font-medium">Tambah Unit Kerja</span>
                </div>
              </button>
              <button className="w-full text-left p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200 group">
                <div className="flex items-center">
                  <CreditCard className="w-5 h-5 text-green-600 dark:text-green-400 mr-3 group-hover:scale-110 transition-transform duration-200" />
                  <span className="text-gray-900 dark:text-white font-medium">Tambah EDC/CCTV</span>
                </div>
              </button>
              <button className="w-full text-left p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200 group">
                <div className="flex items-center">
                  <BarChart3 className="w-5 h-5 text-purple-600 dark:text-purple-400 mr-3 group-hover:scale-110 transition-transform duration-200" />
                  <span className="text-gray-900 dark:text-white font-medium">Lihat Laporan</span>
                </div>
              </button>
            </div>
          </div>

          {/* System Info */}
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl shadow-sm p-6 text-white">
            <h3 className="text-lg font-semibold mb-4">Informasi Sistem</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-blue-100">Tahun Aktif</span>
                <span className="font-semibold">{selectedYear}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-blue-100">Total Lokasi</span>
                <span className="font-semibold">{stats.totalLocations}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-blue-100">Status</span>
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-1 animate-pulse"></div>
                  Online
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;