"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { HelpCircle, ChevronDown } from "lucide-react"
import { motion } from "framer-motion"

const faqs = [
  {
    question: "How accurate are the price predictions?",
    answer:
      "Our AI model achieves 87% accuracy on historical data by analyzing weather patterns, market arrivals, seasonal trends, and historical prices. Accuracy may vary based on market conditions and forecast horizon.",
  },
  {
    question: "Where does the data come from?",
    answer:
      "We aggregate data from multiple sources including government agricultural departments, weather services, market committees, and historical price databases to ensure comprehensive and reliable predictions.",
  },
  {
    question: "How often are predictions updated?",
    answer:
      "Predictions are updated daily with the latest market data, weather information, and supply chain metrics to provide the most current forecasts possible.",
  },
  {
    question: "Can I get predictions for other crops?",
    answer:
      "Currently we support major crops like tomatoes, onions, potatoes, rice, wheat, and corn. We're continuously expanding our coverage to include more commodities based on user demand.",
  },
  {
    question: "What factors influence price predictions?",
    answer:
      "Key factors include weather conditions (85% importance), market arrivals (72%), seasonal trends (68%), historical prices (61%), and demand patterns (45%). Each factor is weighted based on its predictive power.",
  },
]

export function FloatingHelp() {
  const [isOpen, setIsOpen] = useState(false)
  const [openFaq, setOpenFaq] = useState<number | null>(null)

  return (
    <>
      {/* Floating Help Button */}
      <motion.div
        className="fixed bottom-6 right-6 z-50"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 1, duration: 0.3 }}
      >
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button
              size="lg"
              className="rounded-full w-14 h-14 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110"
            >
              <HelpCircle className="h-6 w-6" />
              <span className="sr-only">Help & FAQs</span>
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <HelpCircle className="h-5 w-5 text-primary" />
                Frequently Asked Questions
              </DialogTitle>
              <DialogDescription>Get answers to common questions about AgriPrice Predictor</DialogDescription>
            </DialogHeader>

            <div className="space-y-4 mt-4">
              {faqs.map((faq, index) => (
                <Card key={index} className="border-0 bg-secondary/20">
                  <Collapsible open={openFaq === index} onOpenChange={(open) => setOpenFaq(open ? index : null)}>
                    <CollapsibleTrigger asChild>
                      <CardHeader className="cursor-pointer hover:bg-secondary/30 transition-colors rounded-lg">
                        <CardTitle className="text-base flex items-center justify-between">
                          {faq.question}
                          <ChevronDown
                            className={`h-4 w-4 transition-transform ${openFaq === index ? "rotate-180" : ""}`}
                          />
                        </CardTitle>
                      </CardHeader>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <CardContent className="pt-0">
                        <p className="text-sm text-muted-foreground leading-relaxed">{faq.answer}</p>
                      </CardContent>
                    </CollapsibleContent>
                  </Collapsible>
                </Card>
              ))}
            </div>

            <div className="mt-6 p-4 bg-primary/5 rounded-lg border border-primary/20">
              <h4 className="font-semibold text-primary mb-2">Need More Help?</h4>
              <p className="text-sm text-muted-foreground">
                Contact our support team at support@agriprice.com or call +91-1234567890 for personalized assistance.
              </p>
            </div>
          </DialogContent>
        </Dialog>
      </motion.div>
    </>
  )
}
