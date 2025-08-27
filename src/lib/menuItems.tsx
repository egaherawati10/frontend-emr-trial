import { MenuProps } from "@/components/cards/MenuCards";

export const menuItem: MenuProps[] = [
    { 
        id : 1,
        name: 'Dashboard', 
        path: '/dashboard/admin' 
    },
    { 
        id : 2,
        name: 'Polyclinic', 
        path: '/polyclinic' 
    },
    { 
        id : 3,
        name: 'Records', 
        path: '/trialrecords' 
    },
    { 
        id : 4,
        name: 'Services', 
        path: '/trialservice' 
    },
    { 
        id : 5,
        name: 'Pharmacy', 
        path: '/trialpharmacy'
    },
    {
        id : 6,
        name: 'Billing',
        path: '/trialpayment'
    }
]