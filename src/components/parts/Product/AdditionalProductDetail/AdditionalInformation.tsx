type AdditionalInformationProps = {
  weight: string;
  color?: string;
  type: string;
  category: string;
};

const AdditionalInformation = ({
  weight,
  type,
  category,
}: AdditionalInformationProps) => {
  const details = [
    {
      label: 'Pack Size / Weight',
      value: weight || 'Standard pack',
    },
    {
      label: 'Farming Standard',
      value: type === 'Organic' ? 'Certified Organic · Pesticide-Free' : type,
    },
    {
      label: 'Aisle / Category',
      value: category,
    },
    {
      label: 'Farm Origin',
      value: 'Partner Highlands — Lembang, Cipanas & Bedugul',
    },
    {
      label: 'Freshness & Cold-Chain',
      value: 'Harvested at dawn · Cold-chain delivery across Greater Jakarta',
    },
  ];

  return (
    <dl className="divide-y divide-border rounded-xl border border-border bg-surface-subtle/50">
      {details.map((item) => (
        <div
          key={item.label}
          className="grid grid-cols-1 gap-1 px-5 py-3.5 sm:grid-cols-3 sm:gap-4"
        >
          <dt className="text-sm font-semibold text-foreground">{item.label}</dt>
          <dd className="text-sm text-muted-foreground sm:col-span-2">
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
};

export default AdditionalInformation;
