type TemplateFn = (payload: any) => { subject: string; html: string; text?: string };

export const Templates = {
  low_inventory: (p: { blood_type: string; count: number; min: number }) => {
    const subject = `Low inventory: ${p.blood_type} (${p.count}/${p.min})`;
    const html = `
      <div style="font-family:Arial,Helvetica,sans-serif">
        <h2>Low Inventory Alert</h2>
        <p><strong>Blood type:</strong> ${p.blood_type}</p>
        <p><strong>Available units:</strong> ${p.count}</p>
        <p><strong>Threshold:</strong> ${p.min}</p>
        <p>Please restock or review active requests.</p>
      </div>`;
    const text = `Low inventory: ${p.blood_type} (${p.count}/${p.min})`;
    return { subject, html, text };
  },

  urgent_request: (p: { request_id: string }) => {
    const subject = `Urgent request ${p.request_id}`;
    const html = `
      <div style="font-family:Arial,Helvetica,sans-serif">
        <h2>Urgent Request</h2>
        <p>Request <code>${p.request_id}</code> has been marked as urgent.</p>
        <p>Open dashboard to review and match.</p>
      </div>`;
    const text = `Urgent request ${p.request_id}`;
    return { subject, html, text };
  },
} as const;

export type TemplateKey = keyof typeof Templates;

// Export default too, so either import style works
export default Templates;
