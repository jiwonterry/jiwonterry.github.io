/* Cross-page screen list for the Label It mockup panel */
window.LI_PAGEOF={'lpa-auth':'lpa.html','lpa-list':'lpa.html','lpa-detail':'lpa.html','lpa-cdetail':'lpa.html',
 'li-va':'labelit-va.html','li-vabox':'labelit-va.html','li-frhist':'labelit-fr-mo.html','li-frdet':'labelit-fr-mo.html','li-frold':'labelit-fr-mo.html','li-frco':'labelit-fr-mo.html','li-mo':'labelit-fr-mo.html'};
const LI_STUB={lpa:[{g:'Label It · LPA (Labeling Partner Admin)'},{id:'lpa-auth',t:'Account',sub:'Login · Password · Profile',sc:[]},{id:'lpa-list',t:'Order List',sub:'All · New · Dropped Off · Shipped · Canceled',sc:[]},{id:'lpa-detail',t:'Order Details',sub:'Single PO',sc:[]},{id:'lpa-cdetail',t:'Consolidated Order Details',sub:'CT · consolidated shipping',sc:[]}],
 svc:[{g:'Label It · Vendor Admin'},{id:'li-va',t:'Order Details',sub:'Shipping Information · On the way to Partner',sc:[]},{id:'li-vabox',t:'Box Information modal',sub:'History · Adjustment',sc:[]},
  {g:'Label It · Front · Mobile'},{id:'li-frhist',t:'Label It Order History',sc:[]},{id:'li-frdet',t:'Label It Order Detail',sc:[]},{id:'li-frold',t:'Order History · Order Details',sub:'Changes to existing screens',sc:[]},{id:'li-frco',t:'Checkout · Payment',sub:'Label It shipping fee card',sc:[]},{id:'li-mo',t:'Mobile',sub:'Label It Orders',sc:[]}]};
window.LI_ALL=()=>[...(window.LPA_S||LI_STUB.lpa),...(window.SVC_S||LI_STUB.svc)];
