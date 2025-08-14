                  {/* Original Email Content from Logic App */}
                  {analysis.emailDetails.originalEmailContent && analysis.emailDetails.originalEmailContent !== 'No email content available' && (
                    <div>
                      <h4 className="font-medium mb-2 flex items-center space-x-2">
                        <Bot className="h-4 w-4 text-blue-600" />
                        <span>Original Email Content (from Logic App):</span>
                      </h4>
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 max-h-64 overflow-y-auto">
                        <div className="text-sm text-gray-700 font-sans" dangerouslySetInnerHTML={{
                          __html: analysis.emailDetails.originalEmailContent.replace(/\n/g, '<br>')
                        }} />
                      </div>
                    </div>
                  )}