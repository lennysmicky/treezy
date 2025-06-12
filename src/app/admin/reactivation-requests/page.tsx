
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, CheckCircle, XCircle, Inbox } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { mockReactivationRequests, type ReactivationRequest } from '@/lib/mockData';
import { useToast } from '@/hooks/use-toast';

const translations = {
  en: {
    pageTitle: "Reactivation Requests",
    backToAdminDashboard: "Back to Admin Dashboard",
    headerEmail: "Email",
    headerMessage: "Message",
    headerRequestedAt: "Requested At",
    headerStatus: "Status",
    headerActions: "Actions",
    statusPending: "Pending",
    statusApproved: "Approved",
    statusRejected: "Rejected",
    approveButton: "Approve",
    rejectButton: "Reject",
    noRequests: "No reactivation requests found.",
    requestApprovedToast: (email: string) => `Reactivation request for ${email} approved. (Simulated)`,
    requestRejectedToast: (email: string) => `Reactivation request for ${email} rejected. (Simulated)`,
    viewUserDetails: "View User Details (Placeholder)",
  },
  fr: {
    pageTitle: "Demandes de Réactivation",
    backToAdminDashboard: "Retour au Tableau de Bord Admin",
    headerEmail: "E-mail",
    headerMessage: "Message",
    headerRequestedAt: "Demandé le",
    headerStatus: "Statut",
    headerActions: "Actions",
    statusPending: "En attente",
    statusApproved: "Approuvée",
    statusRejected: "Rejetée",
    approveButton: "Approuver",
    rejectButton: "Rejeter",
    noRequests: "Aucune demande de réactivation trouvée.",
    requestApprovedToast: (email: string) => `Demande de réactivation pour ${email} approuvée. (Simulation)`,
    requestRejectedToast: (email: string) => `Demande de réactivation pour ${email} rejetée. (Simulation)`,
    viewUserDetails: "Voir Détails Utilisateur (Placeholder)",
  }
};

export default function AdminReactivationRequestsPage() {
  const { language } = useAuth();
  const { toast } = useToast();
  // Use a state variable to manage requests for dynamic updates
  const [requests, setRequests] = useState<ReactivationRequest[]>(mockReactivationRequests);

  // Update local state if mockReactivationRequests changes (e.g. after a new request submission)
  // This is a simple way to keep it in sync for the demo.
  // In a real app, data would be fetched and re-fetched.
  useEffect(() => {
    setRequests([...mockReactivationRequests]);
  }, []); // Re-run if mockReactivationRequests identity changes - which it might not in this simple setup.
           // A button to "refresh" or a more sophisticated state management would be better for real apps.

  const t = (key: keyof typeof translations.en, param?: any) => {
    const lang = language as 'en' | 'fr';
    const translationSet = translations[lang] || translations.en;
    const translationValue = translationSet[key];
    if (typeof translationValue === 'function') {
      return translationValue(param);
    }
    return translationValue || key.toString();
  };

  const handleUpdateRequestStatus = (id: string, newStatus: 'approved' | 'rejected') => {
    // Update in the global mock array (for cross-session simulation within the same browser tab session)
    const requestIndexInMock = mockReactivationRequests.findIndex(req => req.id === id);
    if (requestIndexInMock !== -1) {
      mockReactivationRequests[requestIndexInMock].status = newStatus;
    }

    // Update local state for immediate UI refresh
    setRequests(prevRequests =>
      prevRequests.map(req =>
        req.id === id ? { ...req, status: newStatus } : req
      )
    );

    const requestEmail = requests.find(req => req.id === id)?.email || 'N/A';
    toast({
      title: newStatus === 'approved' ? t('requestApprovedToast', requestEmail) : t('requestRejectedToast', requestEmail),
    });

    // In a real app, you would also update the user's actual status in your user database.
    // For example, find the user by email and set their status to 'Active'.
  };


  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" asChild>
          <Link href="/admin/dashboard">
            <ArrowLeft className="h-4 w-4" />
            <span className="sr-only">{t('backToAdminDashboard')}</span>
          </Link>
        </Button>
        <h1 className="text-3xl font-bold font-headline flex items-center">
          <Inbox className="mr-3 h-7 w-7 text-primary" />
          {t('pageTitle')}
        </h1>
      </div>

      <div className="border rounded-lg shadow-md overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('headerEmail')}</TableHead>
              <TableHead className="min-w-[300px]">{t('headerMessage')}</TableHead>
              <TableHead>{t('headerRequestedAt')}</TableHead>
              <TableHead>{t('headerStatus')}</TableHead>
              <TableHead className="text-right">{t('headerActions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {requests.length > 0 ? (
              requests.map((request) => (
                <TableRow key={request.id}>
                  <TableCell className="font-medium">
                    <Button variant="link" asChild className="p-0 h-auto text-primary">
                      {/* In a real app, link to user detail page if email exists */}
                      <Link href={`/admin/users?search=${request.email}`} title={t('viewUserDetails')}>
                        {request.email}
                      </Link>
                    </Button>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground max-w-md truncate" title={request.message}>
                    {request.message}
                  </TableCell>
                  <TableCell>{new Date(request.requestedAt).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        request.status === 'pending' ? 'secondary' :
                        request.status === 'approved' ? 'default' : 'destructive'
                      }
                      className={request.status === 'approved' ? 'bg-green-500 hover:bg-green-600 text-white' : ''}
                    >
                      {request.status === 'pending' && t('statusPending')}
                      {request.status === 'approved' && t('statusApproved')}
                      {request.status === 'rejected' && t('statusRejected')}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right space-x-1">
                    {request.status === 'pending' && (
                      <>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleUpdateRequestStatus(request.id, 'approved')}
                          className="text-green-600 hover:bg-green-100 hover:text-green-700"
                          title={t('approveButton')}
                        >
                          <CheckCircle className="mr-1 h-4 w-4" /> {t('approveButton')}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleUpdateRequestStatus(request.id, 'rejected')}
                          className="text-red-600 hover:bg-red-100 hover:text-red-700"
                          title={t('rejectButton')}
                        >
                          <XCircle className="mr-1 h-4 w-4" /> {t('rejectButton')}
                        </Button>
                      </>
                    )}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground py-10">
                  {t('noRequests')}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
