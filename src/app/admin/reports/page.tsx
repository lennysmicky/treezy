
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Eye, CheckCircle, XCircle, Search, Filter, FileText } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { mockReports, type Report, mockTrees, initialMockAdminUsersData } from '@/lib/mockData';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const translations = {
  en: {
    pageTitle: "Manage Reports",
    backToAdminDashboard: "Back to Admin Dashboard",
    searchPlaceholder: "Search by tree name, user, or reason...",
    filterByStatusLabel: "Filter by Status",
    allStatusesOption: "All Statuses",
    headerTreeName: "Tree Name",
    headerReportedBy: "Reported By",
    headerReason: "Reason",
    headerReportedAt: "Reported At",
    headerStatus: "Status",
    headerActions: "Actions",
    statusPending: "Pending",
    statusInvestigating: "Investigating",
    statusResolved: "Resolved",
    statusRejected: "Rejected",
    actionViewTree: "View Tree",
    actionViewUser: "View User",
    actionMarkInvestigating: "Investigating",
    actionMarkResolved: "Resolve",
    actionMarkRejected: "Reject",
    noReports: "No reports found.",
    reportUpdatedToast: (reportId: string, status: string) => `Report ${reportId} status updated to ${status}.`,
    unknownUser: "Unknown User",
  },
  fr: {
    pageTitle: "Gérer les Rapports",
    backToAdminDashboard: "Retour au Tableau de Bord Admin",
    searchPlaceholder: "Rechercher par nom d'arbre, utilisateur ou raison...",
    filterByStatusLabel: "Filtrer par Statut",
    allStatusesOption: "Tous les Statuts",
    headerTreeName: "Nom de l'Arbre",
    headerReportedBy: "Signalé par",
    headerReason: "Raison",
    headerReportedAt: "Signalé le",
    headerStatus: "Statut",
    headerActions: "Actions",
    statusPending: "En attente",
    statusInvestigating: "Enquête",
    statusResolved: "Résolu",
    statusRejected: "Rejeté",
    actionViewTree: "Voir l'Arbre",
    actionViewUser: "Voir l'Utilisateur",
    actionMarkInvestigating: "Enquête",
    actionMarkResolved: "Résoudre",
    actionMarkRejected: "Rejeter",
    noReports: "Aucun rapport trouvé.",
    reportUpdatedToast: (reportId: string, status: string) => `Statut du rapport ${reportId} mis à jour à ${status}.`,
    unknownUser: "Utilisateur Inconnu",
  }
};

export default function AdminReportsPage() {
  const { language } = useAuth();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<Report['status'] | 'all'>('all');
  const [reports, setReports] = useState<Report[]>(mockReports);
  const [filteredReports, setFilteredReports] = useState<Report[]>(mockReports);
  const [, forceRender] = React.useState(0);

  const t = useCallback((key: keyof typeof translations.en, param?: any) => {
    const lang = language as 'en' | 'fr';
    const translationSet = translations[lang] || translations.en;
    let entry = translationSet[key];
    if (entry === undefined && lang !== 'en') { entry = translations.en[key]; }
    if (typeof entry === 'function') { return entry(param); }
    return entry || key.toString();
  }, [language]);
  
  useEffect(() => {
    const interval = setInterval(() => {
       // Re-filter reports to pick up new ones from mockData
      let currentReports = [...mockReports]; 
      if (filterStatus !== 'all') {
        currentReports = currentReports.filter(report => report.status === filterStatus);
      }
      if (searchTerm) {
        const lowerSearchTerm = searchTerm.toLowerCase();
        currentReports = currentReports.filter(report => {
          const tree = mockTrees.find(t => t.id === report.treeId);
          const user = initialMockAdminUsersData.find(u => u.id === report.reportedByUserId);
          return (
            (tree?.name?.toLowerCase().includes(lowerSearchTerm)) ||
            (report.treeName?.toLowerCase().includes(lowerSearchTerm)) || // Include reported treeName
            (user?.name?.toLowerCase().includes(lowerSearchTerm)) ||
            (user?.email?.toLowerCase().includes(lowerSearchTerm)) ||
            (report.reason.toLowerCase().includes(lowerSearchTerm))
          );
        });
      }
      setFilteredReports(currentReports);
      setReports(mockReports); // Ensure local reports state is also in sync
    }, 2000); // Refresh every 2 seconds
    return () => clearInterval(interval);
  }, [searchTerm, filterStatus]); // Removed 'reports' from dependencies to avoid loop with interval

  useEffect(() => {
    // Initial filter application
    let currentReports = [...reports]; 
    if (filterStatus !== 'all') {
      currentReports = currentReports.filter(report => report.status === filterStatus);
    }
    if (searchTerm) {
      const lowerSearchTerm = searchTerm.toLowerCase();
      currentReports = currentReports.filter(report => {
        const tree = mockTrees.find(t => t.id === report.treeId);
        const user = initialMockAdminUsersData.find(u => u.id === report.reportedByUserId);
        return (
          (tree?.name?.toLowerCase().includes(lowerSearchTerm)) ||
          (report.treeName?.toLowerCase().includes(lowerSearchTerm)) ||
          (user?.name?.toLowerCase().includes(lowerSearchTerm)) ||
          (user?.email?.toLowerCase().includes(lowerSearchTerm)) ||
          (report.reason.toLowerCase().includes(lowerSearchTerm))
        );
      });
    }
    setFilteredReports(currentReports);
  }, [searchTerm, filterStatus, reports]);


  const handleUpdateReportStatus = (reportId: string, newStatus: Report['status']) => {
    const reportIndexInMock = mockReports.findIndex(r => r.id === reportId);
    if (reportIndexInMock !== -1) {
      mockReports[reportIndexInMock].status = newStatus;
      setReports(prevReports => prevReports.map(r => r.id === reportId ? { ...r, status: newStatus } : r));
      forceRender(c => c + 1);
    }
    toast({
      title: t('reportUpdatedToast', reportId, newStatus),
    });
  };

  const getReportedByDisplay = (userId: string) => {
    const user = initialMockAdminUsersData.find(u => u.id === userId);
    return user ? user.name || user.email : t('unknownUser');
  };
  
  const statusOptions: Array<Report['status'] | 'all'> = ['all', 'pending', 'investigating', 'resolved', 'rejected'];


  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" asChild>
                <Link href="/admin/dashboard">
                    <ArrowLeft className="h-4 w-4"/>
                    <span className="sr-only">{t('backToAdminDashboard')}</span>
                </Link>
            </Button>
            <h1 className="text-3xl font-bold font-headline flex items-center">
                <FileText className="mr-3 h-7 w-7 text-primary" />
                {t('pageTitle')}
            </h1>
        </div>
        <div className="flex gap-2 items-center w-full md:w-auto">
          <div className="relative flex-grow md:flex-grow-0">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input 
              type="search" 
              placeholder={t('searchPlaceholder')} 
              className="pl-8 w-full md:w-[280px]" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
           <Select value={filterStatus} onValueChange={(value) => setFilterStatus(value as Report['status'] | 'all')}>
              <SelectTrigger className="w-full md:w-[180px]">
                <Filter className="h-4 w-4 mr-2 text-muted-foreground" />
                <SelectValue placeholder={t('filterByStatusLabel')} />
              </SelectTrigger>
              <SelectContent>
                {statusOptions.map(status => (
                    <SelectItem key={status} value={status}>
                        {status === 'all' ? t('allStatusesOption') : t(`status${status.charAt(0).toUpperCase() + status.slice(1)}` as keyof typeof translations.en)}
                    </SelectItem>
                ))}
              </SelectContent>
            </Select>
        </div>
      </div>


      <div className="border rounded-lg shadow-md overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('headerTreeName')}</TableHead>
              <TableHead>{t('headerReportedBy')}</TableHead>
              <TableHead className="min-w-[250px]">{t('headerReason')}</TableHead>
              <TableHead>{t('headerReportedAt')}</TableHead>
              <TableHead>{t('headerStatus')}</TableHead>
              <TableHead className="text-right">{t('headerActions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredReports.length > 0 ? (
              filteredReports.map((report) => (
                <TableRow key={report.id}>
                  <TableCell className="font-medium">
                    <Button variant="link" asChild className="p-0 h-auto text-primary">
                      <Link href={`/client/trees/${report.treeId}`} title={t('actionViewTree')}>
                        {report.treeName || mockTrees.find(t=>t.id === report.treeId)?.name || 'N/A'}
                      </Link>
                    </Button>
                  </TableCell>
                  <TableCell>
                     <Button variant="link" asChild className="p-0 h-auto">
                        <Link href={`/admin/users/${report.reportedByUserId}`} title={t('actionViewUser')}>
                            {getReportedByDisplay(report.reportedByUserId)}
                        </Link>
                     </Button>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground max-w-xs truncate" title={report.reason}>
                    {report.reason}
                  </TableCell>
                  <TableCell>{new Date(report.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        report.status === 'pending' ? 'secondary' :
                        report.status === 'resolved' ? 'default' :
                        report.status === 'rejected' ? 'destructive' :
                        'outline' // for investigating
                      }
                      className={
                        report.status === 'resolved' ? 'bg-green-500 hover:bg-green-600 text-white' : 
                        report.status === 'investigating' ? 'border-blue-500 text-blue-600' : ''
                      }
                    >
                      {t(`status${report.status.charAt(0).toUpperCase() + report.status.slice(1)}` as keyof typeof translations.en)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right space-x-1">
                    {report.status === 'pending' && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleUpdateReportStatus(report.id, 'investigating')}
                        className="text-blue-600 hover:bg-blue-100 hover:text-blue-700"
                        title={t('actionMarkInvestigating')}
                      >
                         {t('actionMarkInvestigating')}
                      </Button>
                    )}
                    {(report.status === 'pending' || report.status === 'investigating') && (
                      <>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleUpdateReportStatus(report.id, 'resolved')}
                          className="text-green-600 hover:bg-green-100 hover:text-green-700"
                          title={t('actionMarkResolved')}
                        >
                          <CheckCircle className="mr-1 h-4 w-4" /> {t('actionMarkResolved')}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleUpdateReportStatus(report.id, 'rejected')}
                          className="text-red-600 hover:bg-red-100 hover:text-red-700"
                          title={t('actionMarkRejected')}
                        >
                          <XCircle className="mr-1 h-4 w-4" /> {t('actionMarkRejected')}
                        </Button>
                      </>
                    )}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground py-10">
                  {t('noReports')}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

