import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';

// Interface for Card Details
interface CardDetails {
  id?: string;
  cardholderName: string;
  cardNumber: string;
  expirationDate: string;
  cvvCode: string;
}

const AddRemoveCardsPage: React.FC = () => {
  // State for form inputs
  const [cardholderName, setCardholderName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expirationDate, setExpirationDate] = useState('');
  const [cvvCode, setCvvCode] = useState('');

  // State for stored cards
  const [cards, setCards] = useState<CardDetails[]>([]);

  // Handle form submission to add new card
  const handleAddCard = (e: React.FormEvent) => {
    e.preventDefault();

    // Basic card number validation (example: check length)
    if (cardNumber.replace(/\s/g, '').length !== 16) {
      alert('Please enter a valid 16-digit card number');
      return;
    }

    const newCard: CardDetails = {
      id: Date.now().toString(),
      cardholderName,
      cardNumber,
      expirationDate,
      cvvCode
    };

    setCards([...cards, newCard]);

    // Reset form
    setCardholderName('');
    setCardNumber('');
    setExpirationDate('');
    setCvvCode('');
  };

  // Handle card removal
  const handleRemoveCard = (id: string) => {
    setCards(cards.filter(card => card.id !== id));
  };

  // Format card number for display (hide most digits)
  const formatCardNumber = (cardNumber: string) => {
    return `**** **** **** ${cardNumber.slice(-4)}`;
  };

  return (
    <div className="space-y-6 p-4 md:p-6 max-w-full">


      {/* Add New Card Form */}
      <div className="bg-[#EFF6FF] p-4 sm:p-6 rounded-lg shadow-sm">
        <h2 className="text-base sm:text-lg font-semibold mb-4">Add New Card</h2>
        <form onSubmit={handleAddCard} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Cardholder Name</label>
              <input
                type="text"
                value={cardholderName}
                onChange={(e) => setCardholderName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="John Doe"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Expiration Date</label>
              <input
                type="month"
                value={expirationDate}
                onChange={(e) => setExpirationDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Card Number</label>
              <input
                type="text"
                value={cardNumber}
                onChange={(e) => {
                  // Optional: Add formatting for card number input
                  const formattedNumber = e.target.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim();
                  setCardNumber(formattedNumber);
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="1234 5678 9012 3456"
                maxLength={19}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">CVV Code</label>
              <input
                type="text"
                value={cvvCode}
                onChange={(e) => {
                  // Limit to 3-4 digits
                  const formattedCVV = e.target.value.replace(/\D/g, '').slice(0, 4);
                  setCvvCode(formattedCVV);
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="123"
                maxLength={4}
                required
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 bg-primary text-white rounded-md text-sm font-medium hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
            >
              Add Card
            </button>
          </div>
        </form>
      </div>

      {/* Stored Cards */}
      <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm">
        <h2 className="text-base sm:text-lg font-semibold mb-4">Stored Cards</h2>
        {cards.length === 0 ? (
          <p className="text-center text-gray-500">No cards added yet</p>
        ) : (
          <div className="space-y-4">
            {cards.map((card) => (
              <div
                key={card.id}
                className="border rounded-lg p-4 flex justify-between items-center"
              >
                <div className="flex-grow">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="font-semibold">{card.cardholderName}</h3>
                    <span className="text-sm text-gray-500">
                      {formatCardNumber(card.cardNumber)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <p className="text-sm text-gray-600">
                      Expires: {card.expirationDate}
                    </p>
                  </div>
                </div>
                <button
                  className="text-red-500 hover:text-red-700 ml-4"
                  onClick={() => handleRemoveCard(card.id!)}
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AddRemoveCardsPage;